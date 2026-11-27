using System.Text.Json;
using CityCommunicationCenter.Application.Features;
using CityCommunicationCenter.Application.Features.Jobs;

namespace CityCommunicationCenter.Application.Features.EDevlet;

public sealed record GetEDevletBasvurularQuery(string? Status = null) : IQuery<IReadOnlyList<EDevletBasvuruSummaryResponse>>;

public sealed class GetEDevletBasvurularQueryHandler : IQueryHandler<GetEDevletBasvurularQuery, IReadOnlyList<EDevletBasvuruSummaryResponse>>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public GetEDevletBasvurularQueryHandler(IApplicationDbContext dbContext, ITenantContextAccessor tenantContextAccessor)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public async ValueTask<IReadOnlyList<EDevletBasvuruSummaryResponse>> Handle(
        GetEDevletBasvurularQuery request,
        CancellationToken cancellationToken)
    {
        var tenantId = _tenantContextAccessor.GetCurrent().RequireTenantId();
        await AssignMissingCitizenRequestNumbersAsync(tenantId, cancellationToken);
        var query = _dbContext.EDevletBasvurular
            .AsNoTracking()
            .Where(entity => entity.TenantId == tenantId);

        if (!string.IsNullOrWhiteSpace(request.Status)
            && Enum.TryParse<EDevletBasvuruStatus>(request.Status, true, out var status))
        {
            query = query.Where(entity => entity.Status == status);
        }

        var entities = await query
            .Include(entity => entity.Job)
            .OrderByDescending(entity => entity.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        var rows = entities
            .Select(entity => new EDevletBasvuruSummaryResponse(
                entity.BasvuruId,
                entity.TakipNo,
                entity.CitizenFirstName,
                entity.CitizenLastName,
                entity.BasvuruTipi,
                entity.Description,
                entity.MahalleAdi,
                entity.SokakCaddeAdi,
                entity.Status.ToString(),
                entity.CreatedAtUtc,
                entity.JobId,
                entity.Job != null && entity.Job.JobNumber.HasValue && entity.Job.JobNumberYear.HasValue
                    ? $"T-{entity.Job.JobNumberYear}-{entity.Job.JobNumber}"
                    : null,
                entity.ReopenedAtUtc,
                entity.GetCitizenNotes()
                    .Select(note => new EDevletBasvuruNoteResponse(note.At, note.Kind, note.Text))
                    .ToList(),
                EDevletCitizenRequestSources.Request,
                DeserializePhones(entity.PhoneNumbersJson).FirstOrDefault(),
                entity.CitizenRequestNumber,
                entity.CitizenRequestNumberYear,
                entity.DisKapiNo))
            .ToList();

        if (!string.IsNullOrWhiteSpace(request.Status))
        {
            return rows;
        }

        var notices = await _dbContext.BilgilendirmeIstekleri
            .AsNoTracking()
            .Where(entity => entity.TenantId == tenantId)
            .OrderByDescending(entity => entity.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        rows.AddRange(notices.Select(entity => new EDevletBasvuruSummaryResponse(
            entity.BilgilendirmeIstegiId,
            string.Empty,
            entity.Adi,
            entity.Soyadi,
            EDevletCitizenRequestDefaults.InformationRequestType,
            string.Empty,
            null,
            null,
            entity.IsActive ? "Active" : "Cancelled",
            entity.CreatedAtUtc,
            null,
            null,
            null,
            [],
            EDevletCitizenRequestSources.Information,
            string.Join(' ', new[] { entity.CepUlkeKodu, entity.CepTelefonNo }.Where(part => !string.IsNullOrWhiteSpace(part))))));

        return rows
            .OrderByDescending(row => row.CreatedAtUtc)
            .ToList();
    }

    private async Task AssignMissingCitizenRequestNumbersAsync(Guid tenantId, CancellationToken cancellationToken)
    {
        var missing = await _dbContext.EDevletBasvurular
            .Where(entity => entity.TenantId == tenantId && entity.CitizenRequestNumber == null)
            .OrderBy(entity => entity.BasvuruNumberYear)
            .ThenBy(entity => entity.BasvuruNumber)
            .ThenBy(entity => entity.CreatedAtUtc)
            .ToListAsync(cancellationToken);
        if (missing.Count == 0)
        {
            return;
        }

        foreach (var group in missing.GroupBy(entity => entity.BasvuruNumberYear))
        {
            var next = await SequenceNumberHelper.NextCitizenRequestNumberAsync(
                _dbContext, tenantId, group.Key, cancellationToken);
            foreach (var entity in group)
            {
                entity.CitizenRequestNumber = next;
                entity.CitizenRequestNumberYear = group.Key;
                next++;
            }
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    private static IReadOnlyList<string> DeserializePhones(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return Array.Empty<string>();
        }

        try
        {
            return JsonSerializer.Deserialize<List<string>>(json, new JsonSerializerOptions(JsonSerializerDefaults.Web)) ?? [];
        }
        catch (JsonException)
        {
            return Array.Empty<string>();
        }
    }
}

public sealed record GetEDevletBasvuruByIdQuery(Guid BasvuruId) : IQuery<EDevletBasvuruDetailResponse?>;

public sealed class GetEDevletBasvuruByIdQueryHandler : IQueryHandler<GetEDevletBasvuruByIdQuery, EDevletBasvuruDetailResponse?>
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public GetEDevletBasvuruByIdQueryHandler(IApplicationDbContext dbContext, ITenantContextAccessor tenantContextAccessor)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public async ValueTask<EDevletBasvuruDetailResponse?> Handle(
        GetEDevletBasvuruByIdQuery request,
        CancellationToken cancellationToken)
    {
        var tenantId = _tenantContextAccessor.GetCurrent().RequireTenantId();
        var basvuru = await _dbContext.EDevletBasvurular
            .AsNoTracking()
            .Include(entity => entity.Attachments)
            .FirstOrDefaultAsync(entity => entity.BasvuruId == request.BasvuruId && entity.TenantId == tenantId, cancellationToken);

        if (basvuru is null)
        {
            return null;
        }

        return new EDevletBasvuruDetailResponse(
            basvuru.BasvuruId,
            basvuru.TakipNo,
            basvuru.CitizenTcKimlikNo,
            basvuru.CitizenFirstName,
            basvuru.CitizenLastName,
            basvuru.BasvuruTipi,
            basvuru.Description,
            basvuru.Email,
            DeserializePhones(basvuru.PhoneNumbersJson),
            basvuru.IlceAdi,
            basvuru.MahalleAdi,
            basvuru.SokakCaddeAdi,
            basvuru.DisKapiNo,
            basvuru.IcKapiNo,
            basvuru.OpenAddress,
            basvuru.Latitude,
            basvuru.Longitude,
            basvuru.CevapSekli,
            basvuru.Status.ToString(),
            basvuru.CreatedAtUtc,
            basvuru.JobId,
            basvuru.Attachments.Select(attachment => new EDevletBasvuruAttachmentResponse(
                attachment.AttachmentId,
                attachment.DosyaCesidi,
                attachment.OriginalFileName,
                attachment.ContentType,
                attachment.SizeBytes)).ToList(),
            basvuru.GetCitizenNotes()
                .Select(note => new EDevletBasvuruNoteResponse(note.At, note.Kind, note.Text))
                .ToList(),
            basvuru.ReopenedAtUtc);
    }

    private static IReadOnlyList<string> DeserializePhones(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return Array.Empty<string>();
        }

        try
        {
            return JsonSerializer.Deserialize<List<string>>(json, JsonOptions) ?? [];
        }
        catch (JsonException)
        {
            return Array.Empty<string>();
        }
    }
}

public sealed record ConvertEDevletBasvuruToJobCommand(
    Guid BasvuruId,
    Guid? ActorUserId,
    string Title,
    string Description,
    Guid OwnerDepartmentId,
    string Priority,
    IReadOnlyCollection<Guid>? TargetDepartmentIds,
    DateTimeOffset? DueDateUtc,
    string? Neighborhood,
    string? Street,
    string? OpenAddress,
    string? CitizenName,
    string? CitizenPhone) : ICommand<JobSummaryResponse?>;

public sealed class ConvertEDevletBasvuruToJobCommandValidator : AbstractValidator<ConvertEDevletBasvuruToJobCommand>
{
    public ConvertEDevletBasvuruToJobCommandValidator()
    {
        RuleFor(command => command.Title).NotEmpty().WithMessage("Is basligi zorunludur.");
        RuleFor(command => command.Description).NotEmpty().WithMessage("Is aciklamasi zorunludur.");
        RuleFor(command => command.Priority).NotEmpty().WithMessage("Oncelik zorunludur.");
        RuleFor(command => command.OwnerDepartmentId).NotEmpty().WithMessage("Sahip mudurluk zorunludur.");
    }
}

public sealed class ConvertEDevletBasvuruToJobCommandHandler : ICommandHandler<ConvertEDevletBasvuruToJobCommand, JobSummaryResponse?>
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;
    private readonly IMediator _sender;

    public ConvertEDevletBasvuruToJobCommandHandler(
        IApplicationDbContext dbContext,
        ITenantContextAccessor tenantContextAccessor,
        IMediator sender)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
        _sender = sender;
    }

    public async ValueTask<JobSummaryResponse?> Handle(
        ConvertEDevletBasvuruToJobCommand request,
        CancellationToken cancellationToken)
    {
        var context = _tenantContextAccessor.GetCurrent();
        var tenantId = context.RequireTenantId();
        _ = await ActorAuthorization.RequireActiveActorAsync(_dbContext, request.ActorUserId, tenantId, cancellationToken);

        var basvuru = await _dbContext.EDevletBasvurular
            .FirstOrDefaultAsync(entity => entity.BasvuruId == request.BasvuruId && entity.TenantId == tenantId, cancellationToken);
        if (basvuru is null)
        {
            return null;
        }

        if (basvuru.Status == EDevletBasvuruStatus.ConvertedToJob && basvuru.JobId.HasValue)
        {
            var existingJob = await _dbContext.Jobs.FirstOrDefaultAsync(
                job => job.JobId == basvuru.JobId.Value && job.TenantId == tenantId,
                cancellationToken);
            if (existingJob is not null)
            {
                return await JobSummaryResponseFactory.CreateAsync(_dbContext, existingJob, cancellationToken);
            }
        }

        if (basvuru.Status != EDevletBasvuruStatus.PendingReview)
        {
            throw ValidationExceptionFactory.Field(nameof(request.BasvuruId), "Yalnizca onay bekleyen e-Devlet basvurulari is akisina alinabilir.");
        }

        var citizenName = string.IsNullOrWhiteSpace(request.CitizenName)
            ? $"{basvuru.CitizenFirstName} {basvuru.CitizenLastName}".Trim()
            : request.CitizenName.Trim();
        var citizenPhone = string.IsNullOrWhiteSpace(request.CitizenPhone)
            ? DeserializePhones(basvuru.PhoneNumbersJson).FirstOrDefault()
            : request.CitizenPhone.Trim();

        var description = string.IsNullOrWhiteSpace(request.Description)
            ? (basvuru.Description ?? string.Empty).Trim()
            : request.Description.Trim();
        if (string.IsNullOrWhiteSpace(description))
        {
            throw ValidationExceptionFactory.Field(nameof(request.Description), "İş açıklaması zorunludur.");
        }

        var jobSummary = await _sender.Send(new CreateJobCommand(
            request.ActorUserId,
            EDevletCitizenRequestDefaults.Title,
            description,
            request.OwnerDepartmentId,
            OwnerUserIds: null,
            request.Priority,
            RequestType: JobRequestType.Citizen.ToString(),
            IsProject: false,
            CitizenName: citizenName,
            CitizenPhone: citizenPhone,
            StartDateUtc: null,
            request.DueDateUtc,
            TargetDepartmentIds: request.TargetDepartmentIds,
            SourceType: JobSourceType.EDevlet.ToString(),
            SourceRefId: basvuru.BasvuruId,
            Latitude: basvuru.Latitude,
            Longitude: basvuru.Longitude,
            Neighborhood: request.Neighborhood ?? basvuru.MahalleAdi,
            Street: request.Street ?? basvuru.SokakCaddeAdi,
            OpenAddress: request.OpenAddress ?? basvuru.OpenAddress), cancellationToken);

        basvuru.JobId = jobSummary.JobId;
        basvuru.Status = EDevletBasvuruStatus.ConvertedToJob;
        basvuru.UpdatedByUserId = request.ActorUserId;
        basvuru.UpdatedAtUtc = DateTimeOffset.UtcNow;
        await _dbContext.SaveChangesAsync(cancellationToken);

        return jobSummary;
    }

    private static IReadOnlyList<string> DeserializePhones(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return Array.Empty<string>();
        }

        try
        {
            return JsonSerializer.Deserialize<List<string>>(json, JsonOptions) ?? [];
        }
        catch (JsonException)
        {
            return Array.Empty<string>();
        }
    }
}

public sealed record RejectEDevletBasvuruCommand(Guid BasvuruId, Guid? ActorUserId) : ICommand<bool>;

public sealed class RejectEDevletBasvuruCommandHandler : ICommandHandler<RejectEDevletBasvuruCommand, bool>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public RejectEDevletBasvuruCommandHandler(IApplicationDbContext dbContext, ITenantContextAccessor tenantContextAccessor)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public async ValueTask<bool> Handle(RejectEDevletBasvuruCommand request, CancellationToken cancellationToken)
    {
        var tenantId = _tenantContextAccessor.GetCurrent().RequireTenantId();
        _ = await ActorAuthorization.RequireActiveActorAsync(_dbContext, request.ActorUserId, tenantId, cancellationToken);
        var basvuru = await _dbContext.EDevletBasvurular
            .FirstOrDefaultAsync(entity => entity.BasvuruId == request.BasvuruId && entity.TenantId == tenantId, cancellationToken);
        if (basvuru is null)
        {
            return false;
        }

        if (basvuru.Status == EDevletBasvuruStatus.ConvertedToJob)
        {
            throw ValidationExceptionFactory.Field(nameof(request.BasvuruId), "İşe alınmış e-Devlet başvurusu iptal edilemez.");
        }

        basvuru.Status = EDevletBasvuruStatus.Rejected;
        basvuru.UpdatedByUserId = request.ActorUserId;
        basvuru.UpdatedAtUtc = DateTimeOffset.UtcNow;
        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }
}

public sealed record GetEDevletChannelActiveQuery : IQuery<bool>;

public sealed class GetEDevletChannelActiveQueryHandler : IQueryHandler<GetEDevletChannelActiveQuery, bool>
{
    private readonly ISocialMediaSettingsProvider _settingsProvider;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public GetEDevletChannelActiveQueryHandler(
        ISocialMediaSettingsProvider settingsProvider,
        ITenantContextAccessor tenantContextAccessor)
    {
        _settingsProvider = settingsProvider;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public ValueTask<bool> Handle(GetEDevletChannelActiveQuery request, CancellationToken cancellationToken)
    {
        var tenantId = _tenantContextAccessor.GetCurrent().RequireTenantId();
        var settings = _settingsProvider.GetSettings(tenantId);
        return ValueTask.FromResult(EDevletCitizenRequestDefaults.IsConfigured(settings?.EDevlet));
    }
}
