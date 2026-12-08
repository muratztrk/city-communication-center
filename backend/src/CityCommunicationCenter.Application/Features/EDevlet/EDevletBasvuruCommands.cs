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
        await AssignMissingNoticeNumbersAsync(tenantId, cancellationToken);
        var parsedStatus = !string.IsNullOrWhiteSpace(request.Status)
            && Enum.TryParse<EDevletBasvuruStatus>(request.Status, true, out var status)
            ? status
            : (EDevletBasvuruStatus?)null;
        var query = _dbContext.EDevletBasvurular
            .AsNoTracking()
            .Where(entity => entity.TenantId == tenantId);
        if (parsedStatus.HasValue)
        {
            query = query.Where(entity => entity.Status == parsedStatus.Value);
        }

        var entities = await query
            .Include(entity => entity.Job)
            .OrderByDescending(entity => entity.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        var noticesQuery = _dbContext.BilgilendirmeIstekleri
            .AsNoTracking()
            .Where(entity => entity.TenantId == tenantId);
        if (parsedStatus == EDevletBasvuruStatus.PendingReview)
        {
            noticesQuery = noticesQuery.Where(entity => entity.JobId == null && (entity.IsActive || entity.CancelledAtUtc != null));
        }
        else if (parsedStatus == EDevletBasvuruStatus.ConvertedToJob)
        {
            noticesQuery = noticesQuery.Where(entity => entity.JobId != null);
        }
        else if (parsedStatus.HasValue)
        {
            noticesQuery = noticesQuery.Where(entity => false);
        }

        var notices = await noticesQuery
            .OrderByDescending(entity => entity.CreatedAtUtc)
            .ToListAsync(cancellationToken);
        var jobIds = entities.Select(entity => entity.JobId).Concat(notices.Select(entity => entity.JobId));
        var destinations = await LoadDestinationNamesAsync(tenantId, jobIds, cancellationToken);
        var jobFacts = await LoadJobGridFactsAsync(tenantId, jobIds, cancellationToken);

        var rows = entities
            .Select(entity => new EDevletBasvuruSummaryResponse(
                entity.BasvuruId,
                entity.TakipNo,
                TurkishText.ToTitleCase(entity.CitizenFirstName) ?? entity.CitizenFirstName,
                TurkishText.ToTitleCase(entity.CitizenLastName) ?? entity.CitizenLastName,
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
                EDevletPhoneList.Primary(entity.PhoneNumbersJson),
                entity.CitizenRequestNumber,
                entity.CitizenRequestNumberYear,
                entity.DisKapiNo,
                entity.Email,
                entity.JobId.HasValue ? destinations.GetValueOrDefault(entity.JobId.Value) : null,
                entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var requestFact)
                    ? requestFact.DueDateUtc
                    : entity.Job?.DueDateUtc,
                DisplayStatus: EDevletGridStatus(entity.Status.ToString(), entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var requestStatus) ? requestStatus : null),
                JobStatus: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var requestJob) ? requestJob.Status : null,
                JobCompletedAtUtc: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var requestCompleted) ? requestCompleted.CompletedAtUtc : null,
                JobUpdatedAtUtc: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var requestUpdated) ? requestUpdated.UpdatedAtUtc : null,
                OpenTaskCount: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var requestOpen) && requestOpen.HasOpenTask ? 1 : 0,
                JobPlannedAtUtc: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var requestPlanned) ? requestPlanned.PlannedAtUtc : null))
            .ToList();

        rows.AddRange(notices.Select(entity => new EDevletBasvuruSummaryResponse(
            entity.BilgilendirmeIstegiId,
            string.Empty,
            TurkishText.ToTitleCase(entity.Adi) ?? entity.Adi,
            TurkishText.ToTitleCase(entity.Soyadi) ?? entity.Soyadi,
            EDevletCitizenRequestDefaults.InformationRequestType,
            entity.CancelledAtUtc.HasValue
                ? EDevletCitizenRequestDefaults.InformationCancellationDescription
                : EDevletCitizenRequestDefaults.InformationDescription,
            null,
            null,
            entity.JobId.HasValue
                ? nameof(EDevletBasvuruStatus.ConvertedToJob)
                : nameof(EDevletBasvuruStatus.PendingReview),
            entity.CreatedAtUtc,
            entity.JobId,
            null,
            null,
            [],
            EDevletCitizenRequestSources.Information,
            string.Join(' ', new[] { entity.CepUlkeKodu, entity.CepTelefonNo }.Where(part => !string.IsNullOrWhiteSpace(part))),
            entity.CitizenRequestNumber,
            entity.CitizenRequestNumberYear,
            null,
            entity.Eposta,
            entity.JobId.HasValue ? destinations.GetValueOrDefault(entity.JobId.Value) : null,
            entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var noticeFact) ? noticeFact.DueDateUtc : null,
            IsCancellation: entity.CancelledAtUtc.HasValue,
            InformationNeighborhoods: string.Join(", ", entity.GetMahalleler().Select(item => item.Ad)),
            DisplayStatus: EDevletGridStatus(
                entity.JobId.HasValue ? nameof(EDevletBasvuruStatus.ConvertedToJob) : nameof(EDevletBasvuruStatus.PendingReview),
                entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var noticeStatus) ? noticeStatus : null),
            JobStatus: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var noticeJob) ? noticeJob.Status : null,
            JobCompletedAtUtc: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var noticeCompleted) ? noticeCompleted.CompletedAtUtc : null,
            JobUpdatedAtUtc: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var noticeUpdated) ? noticeUpdated.UpdatedAtUtc : null,
            OpenTaskCount: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var noticeOpen) && noticeOpen.HasOpenTask ? 1 : 0,
            JobPlannedAtUtc: entity.JobId.HasValue && jobFacts.TryGetValue(entity.JobId.Value, out var noticePlanned) ? noticePlanned.PlannedAtUtc : null)));

        return rows
            .OrderByDescending(row => row.CreatedAtUtc)
            .ToList();
    }

    private sealed record JobGridFact(
        DateTimeOffset? DueDateUtc,
        string Status,
        bool HasOpenTask,
        DateTimeOffset? PlannedAtUtc,
        DateTimeOffset? CompletedAtUtc,
        DateTimeOffset? UpdatedAtUtc);

    private static string EDevletGridStatus(string basvuruStatus, JobGridFact? fact)
    {
        if (basvuruStatus == nameof(EDevletBasvuruStatus.Rejected))
        {
            return "Cancelled";
        }

        if (fact is null || basvuruStatus == nameof(EDevletBasvuruStatus.PendingReview))
        {
            return "PendingApproval";
        }

        if (fact.Status is nameof(JobStatus.Completed))
        {
            return "Completed";
        }

        if (fact.Status is nameof(JobStatus.Cancelled) or nameof(JobStatus.Rejected) or nameof(JobStatus.RevisionRequested))
        {
            return "Cancelled";
        }

        if (fact.PlannedAtUtc.HasValue && fact.Status == nameof(JobStatus.Active) && !fact.HasOpenTask)
        {
            return "Planned";
        }

        if (fact.HasOpenTask && fact.Status == nameof(JobStatus.Active))
        {
            return "InProgress";
        }

        return "ProcessingReceived";
    }

    private async Task<Dictionary<Guid, JobGridFact>> LoadJobGridFactsAsync(
        Guid tenantId,
        IEnumerable<Guid?> jobIds,
        CancellationToken cancellationToken)
    {
        var ids = jobIds.Where(id => id.HasValue).Select(id => id!.Value).Distinct().ToList();
        if (ids.Count == 0)
        {
            return [];
        }

        var jobs = await _dbContext.Jobs
            .AsNoTracking()
            .Where(job => job.TenantId == tenantId && ids.Contains(job.JobId))
            .Select(job => new
            {
                job.JobId,
                job.DueDateUtc,
                Status = job.Status.ToString(),
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
            })
            .ToListAsync(cancellationToken);
        var openJobIds = await _dbContext.Tasks
            .AsNoTracking()
            .Where(task => task.TenantId == tenantId
                && ids.Contains(task.JobId)
                && task.CurrentStatus != Domain.Enums.TaskStatus.Completed
                && task.CurrentStatus != Domain.Enums.TaskStatus.Cancelled
                && task.CurrentStatus != Domain.Enums.TaskStatus.Rejected)
            .Select(task => task.JobId)
            .Distinct()
            .ToListAsync(cancellationToken);
        var open = openJobIds.ToHashSet();
        return jobs.ToDictionary(
            job => job.JobId,
            job => new JobGridFact(
                job.DueDateUtc,
                job.Status,
                open.Contains(job.JobId),
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc));
    }

    private async Task<Dictionary<Guid, string>> LoadDestinationNamesAsync(
        Guid tenantId,
        IEnumerable<Guid?> jobIds,
        CancellationToken cancellationToken)
    {
        var ids = jobIds.Where(id => id.HasValue).Select(id => id!.Value).Distinct().ToList();
        if (ids.Count == 0)
        {
            return [];
        }

        var links = await _dbContext.JobDepartments
            .AsNoTracking()
            .Where(link => link.TenantId == tenantId && ids.Contains(link.JobId))
            .Join(
                _dbContext.Departments.AsNoTracking(),
                link => link.DepartmentId,
                department => department.DepartmentId,
                (link, department) => new { link.JobId, link.Role, department.Name })
            .ToListAsync(cancellationToken);

        return links
            .GroupBy(link => link.JobId)
            .ToDictionary(
                group => group.Key,
                group => group.FirstOrDefault(item => item.Role == JobDepartmentRole.Target)?.Name
                    ?? group.FirstOrDefault(item => item.Role == JobDepartmentRole.Owner)?.Name
                    ?? string.Empty);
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

    private async Task AssignMissingNoticeNumbersAsync(Guid tenantId, CancellationToken cancellationToken)
    {
        var missing = await _dbContext.BilgilendirmeIstekleri
            .Where(entity => entity.TenantId == tenantId && entity.CitizenRequestNumber == null)
            .OrderBy(entity => entity.CreatedAtUtc)
            .ToListAsync(cancellationToken);
        if (missing.Count == 0)
        {
            return;
        }

        foreach (var group in missing.GroupBy(entity => entity.CreatedAtUtc.Year))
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
}

public sealed record GetEDevletBasvuruByIdQuery(Guid BasvuruId) : IQuery<EDevletBasvuruDetailResponse?>;

public sealed class GetEDevletBasvuruByIdQueryHandler : IQueryHandler<GetEDevletBasvuruByIdQuery, EDevletBasvuruDetailResponse?>
{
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
            TurkishText.ToTitleCase(basvuru.CitizenFirstName) ?? basvuru.CitizenFirstName,
            TurkishText.ToTitleCase(basvuru.CitizenLastName) ?? basvuru.CitizenLastName,
            basvuru.BasvuruTipi,
            basvuru.Description,
            basvuru.Email,
            EDevletPhoneList.Numbers(basvuru.PhoneNumbersJson),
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
    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;
    private readonly IMediator _sender;
    private readonly ICitizenJobStatusNotifier? _citizenJobStatusNotifier;

    public ConvertEDevletBasvuruToJobCommandHandler(
        IApplicationDbContext dbContext,
        ITenantContextAccessor tenantContextAccessor,
        IMediator sender,
        ICitizenJobStatusNotifier? citizenJobStatusNotifier = null)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
        _sender = sender;
        _citizenJobStatusNotifier = citizenJobStatusNotifier;
    }

    public async ValueTask<JobSummaryResponse?> Handle(
        ConvertEDevletBasvuruToJobCommand request,
        CancellationToken cancellationToken)
    {
        var context = _tenantContextAccessor.GetCurrent();
        var tenantId = context.RequireTenantId();
        _ = await ActorAuthorization.RequireActiveActorAsync(_dbContext, request.ActorUserId, tenantId, cancellationToken);

        var basvuru = await _dbContext.EDevletBasvurular
            .Include(entity => entity.Attachments)
            .FirstOrDefaultAsync(entity => entity.BasvuruId == request.BasvuruId && entity.TenantId == tenantId, cancellationToken);
        if (basvuru is null)
        {
            return await ConvertNoticeAsync(request, tenantId, cancellationToken);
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

        var citizenName = TurkishText.ToTitleCase(string.IsNullOrWhiteSpace(request.CitizenName)
            ? $"{basvuru.CitizenFirstName} {basvuru.CitizenLastName}".Trim()
            : request.CitizenName.Trim());
        var citizenPhone = string.IsNullOrWhiteSpace(request.CitizenPhone)
            ? EDevletPhoneList.Primary(basvuru.PhoneNumbersJson)
            : request.CitizenPhone.Trim();

        var description = string.IsNullOrWhiteSpace(request.Description)
            ? (basvuru.Description ?? string.Empty).Trim()
            : request.Description.Trim();
        if (string.IsNullOrWhiteSpace(description))
        {
            throw ValidationExceptionFactory.Field(nameof(request.Description), "İş açıklaması zorunludur.");
        }

        var neighborhood = FirstText(request.Neighborhood, basvuru.MahalleAdi);
        var street = FirstText(request.Street, basvuru.SokakCaddeAdi);
        var streetNo = FirstText(basvuru.DisKapiNo);
        var haneNo = FirstText(basvuru.IcKapiNo);
        // Adres Tarifi yalnız iç kapı (hane). BasvuranAcikAdres iletişim adresidir, olay yerine yazılmaz.
        var openAddress = string.IsNullOrWhiteSpace(haneNo)
            ? null
            : (haneNo.StartsWith("Hane No", StringComparison.OrdinalIgnoreCase) ? haneNo : $"Hane No:{haneNo}");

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
            Neighborhood: neighborhood,
            Street: street,
            StreetNo: streetNo,
            OpenAddress: openAddress), cancellationToken);

        basvuru.JobId = jobSummary.JobId;
        basvuru.Status = EDevletBasvuruStatus.ConvertedToJob;
        basvuru.UpdatedByUserId = request.ActorUserId;
        basvuru.UpdatedAtUtc = DateTimeOffset.UtcNow;
        CopyBasvuruAttachments(tenantId, jobSummary.JobId, basvuru);
        await _dbContext.SaveChangesAsync(cancellationToken);
        await NotifyEDevletOpenedAsync(tenantId, jobSummary.JobId, cancellationToken);

        return jobSummary;
    }

    private async ValueTask<JobSummaryResponse?> ConvertNoticeAsync(
        ConvertEDevletBasvuruToJobCommand request,
        Guid tenantId,
        CancellationToken cancellationToken)
    {
        var notice = await _dbContext.BilgilendirmeIstekleri
            .FirstOrDefaultAsync(
                entity => entity.BilgilendirmeIstegiId == request.BasvuruId && entity.TenantId == tenantId,
                cancellationToken);
        if (notice is null)
        {
            return null;
        }

        if (notice.JobId.HasValue)
        {
            var existingJob = await _dbContext.Jobs.FirstOrDefaultAsync(
                job => job.JobId == notice.JobId.Value && job.TenantId == tenantId,
                cancellationToken);
            if (existingJob is not null)
            {
                return await JobSummaryResponseFactory.CreateAsync(_dbContext, existingJob, cancellationToken);
            }
        }

        var isCancellation = !notice.IsActive && notice.CancelledAtUtc.HasValue;
        if (!notice.IsActive && !isCancellation)
        {
            throw ValidationExceptionFactory.Field(nameof(request.BasvuruId), "Yalnızca onay bekleyen e-Devlet başvuruları iş akışına alınabilir.");
        }

        var description = isCancellation
            ? EDevletCitizenRequestDefaults.InformationCancellationDescription
            : FirstText(request.Description) ?? EDevletCitizenRequestDefaults.InformationDescription;
        var phone = string.Join(' ', new[] { notice.CepUlkeKodu, notice.CepTelefonNo }.Where(part => !string.IsNullOrWhiteSpace(part)));
        var neighborhoods = string.Join(", ", notice.GetMahalleler().Select(item => item.Ad));
        var jobSummary = await _sender.Send(new CreateJobCommand(
            request.ActorUserId,
            isCancellation
                ? EDevletCitizenRequestDefaults.InformationCancellationTitle
                : EDevletCitizenRequestDefaults.InformationTitle,
            description,
            request.OwnerDepartmentId,
            OwnerUserIds: null,
            request.Priority,
            RequestType: JobRequestType.Citizen.ToString(),
            IsProject: false,
            CitizenName: TurkishText.ToTitleCase($"{notice.Adi} {notice.Soyadi}".Trim()),
            CitizenPhone: string.IsNullOrWhiteSpace(phone) ? null : phone,
            StartDateUtc: null,
            request.DueDateUtc,
            TargetDepartmentIds: request.TargetDepartmentIds,
            SourceType: JobSourceType.EDevlet.ToString(),
            SourceRefId: notice.BilgilendirmeIstegiId,
            Neighborhood: string.IsNullOrWhiteSpace(neighborhoods) ? null : neighborhoods), cancellationToken);

        notice.JobId = jobSummary.JobId;
        notice.UpdatedByUserId = request.ActorUserId;
        notice.UpdatedAtUtc = DateTimeOffset.UtcNow;
        await _dbContext.SaveChangesAsync(cancellationToken);
        await NotifyEDevletOpenedAsync(tenantId, jobSummary.JobId, cancellationToken);
        return jobSummary;
    }

    private async Task NotifyEDevletOpenedAsync(Guid tenantId, Guid jobId, CancellationToken cancellationToken)
    {
        if (_citizenJobStatusNotifier is null)
        {
            return;
        }

        var status = await _dbContext.Jobs
            .AsNoTracking()
            .Where(job => job.JobId == jobId && job.TenantId == tenantId)
            .Select(job => job.Status)
            .FirstOrDefaultAsync(cancellationToken);
        if (status != JobStatus.Active)
        {
            return;
        }

        await _citizenJobStatusNotifier.SendEDevletCitizenSmsAsync(
            tenantId,
            jobId,
            terminal: false,
            terminalNote: null,
            cancellationToken);
    }

    private void CopyBasvuruAttachments(Guid tenantId, Guid jobId, EDevletBasvuru basvuru)
    {
        foreach (var file in basvuru.Attachments)
        {
            if (string.IsNullOrWhiteSpace(file.StoredFileName))
            {
                continue;
            }

            _dbContext.Attachments.Add(new Attachment
            {
                AttachmentId = Guid.NewGuid(),
                TenantId = tenantId,
                EntityType = "Job",
                EntityId = jobId,
                FileName = string.IsNullOrWhiteSpace(file.OriginalFileName) ? file.StoredFileName : file.OriginalFileName,
                ContentType = string.IsNullOrWhiteSpace(file.ContentType) ? "application/octet-stream" : file.ContentType,
                FileSizeBytes = file.SizeBytes,
                StoredFileName = file.StoredFileName,
                RelativeUrl = $"/uploads/{tenantId}/edevlet-basvuru/{basvuru.BasvuruId}/{file.StoredFileName}",
                CreatedAtUtc = DateTimeOffset.UtcNow,
            });
        }
    }

    private static string? FirstText(params string?[] values) =>
        values.Select(value => value?.Trim()).FirstOrDefault(value => !string.IsNullOrWhiteSpace(value));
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
