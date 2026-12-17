using CityCommunicationCenter.Application.Features.Users;
using CityCommunicationCenter.Domain.Enums;
using WorkflowTaskStatus = CityCommunicationCenter.Domain.Enums.TaskStatus;

namespace CityCommunicationCenter.Application.Features.Reports;

/// <summary>
/// Üst Düzey Yönetici panosundaki pie chart dilimlerine tıklanınca açılan detay popup'ının
/// gridview verisini üretir (card #1343). "Taleplerim" grafiği hariçtir; o grafik yönlendirme yapar.
/// </summary>
public sealed record GetDashboardChartDrilldownQuery(
    string ChartKey,
    string SliceKey,
    DateTimeOffset? FromUtc,
    DateTimeOffset? ToUtc,
    RequestTagDashboardFilter RequestTagStatus = RequestTagDashboardFilter.All,
    bool OverdueOnly = false,
    /// <summary>Anasayfa-Birimler / yönetici mahalle pie: VT dışı talepler de dahil (#6ac2799b).</summary>
    bool IncludeNonCitizenRequests = false,
    bool ReporterOverview = false) : IQuery<DashboardChartDrilldownResponse>;

public sealed class GetDashboardChartDrilldownQueryHandler
    : IQueryHandler<GetDashboardChartDrilldownQuery, DashboardChartDrilldownResponse>
{
    private const int MaxRows = 4000;

    private readonly IApplicationDbContext _dbContext;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public GetDashboardChartDrilldownQueryHandler(
        IApplicationDbContext dbContext,
        ITenantContextAccessor tenantContextAccessor)
    {
        _dbContext = dbContext;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public async ValueTask<DashboardChartDrilldownResponse> Handle(
        GetDashboardChartDrilldownQuery request,
        CancellationToken cancellationToken)
    {
        var context = _tenantContextAccessor.GetCurrent();
        var tenantId = context.RequireTenantId();
        var chartKey = request.ChartKey
            .Replace("dashboard.charts.", string.Empty, StringComparison.Ordinal)
            .Replace("dashboard.citizenChannels.title", "citizenChannels", StringComparison.Ordinal);

        // Birim Yöneticisi/Sorumlusu yalnız "Mahallelerdeki Tüm Talepler" detayına erişir ve yalnız
        // hedef birimi kendi birim(ler)i olan talepleri görür (#6abf5223).
        // Ek rolü Üst Düzey Yönetici olan müdür tenant geneli reporter detayını görür.
        Guid[]? managerDepartmentScope = null;
        var allowReporterOverview = false;
        if (context.RoleCode == "Manager" && context.UserId.HasValue)
        {
            var actor = await _dbContext.Users.AsNoTracking().FirstOrDefaultAsync(
                user => user.TenantId == tenantId && user.UserId == context.UserId.Value && user.IsActive,
                cancellationToken);
            allowReporterOverview = request.ReporterOverview
                && actor is not null
                && UserRoleAccess.HasRole(actor, RoleCode.Reporter);
            if (chartKey == "neighborhoodAllRequests" && !allowReporterOverview)
            {
                managerDepartmentScope = actor is null
                    ? []
                    : await UserDepartmentAccess.GetScopedDepartmentIdsAsync(
                        _dbContext, tenantId, actor, context.ActiveDepartmentId, cancellationToken);
            }
        }
        else if (context.RoleCode is not ("Reporter" or "Operator" or "SystemAdmin"))
        {
            throw new ForbiddenAccessException("Bu rapor detayına yalnızca Üst Düzey Yönetici veya Vatandaş Talep Operatörü erişebilir.");
        }

        if (context.RoleCode == "Manager" && !allowReporterOverview && chartKey != "neighborhoodAllRequests")
        {
            throw new ForbiddenAccessException("Bu rapor detayına yalnızca Üst Düzey Yönetici veya Vatandaş Talep Operatörü erişebilir.");
        }

        var response = chartKey switch
        {
            "externalRequestCreators" => await BuildOwnerDepartmentRowsAsync(tenantId, request, cancellationToken),
            "externalRequestPending" => await BuildTargetDepartmentRowsAsync(
                tenantId,
                request,
                [JobStatus.PendingOwnerApproval, JobStatus.PendingExternalApproval],
                cancellationToken),
            "externalRequestInProgress" => await BuildTargetDepartmentRowsAsync(
                tenantId,
                request,
                [JobStatus.Active],
                cancellationToken,
                nonCitizenOnly: true),
            "externalRequestFulfillers" => await BuildTargetDepartmentRowsAsync(tenantId, request, [JobStatus.Completed], cancellationToken),
            "externalProjectsInProgress" => await BuildTargetDepartmentRowsAsync(
                tenantId,
                request,
                [JobStatus.Active],
                cancellationToken,
                isProject: true,
                nonCitizenOnly: true,
                internalOrReporterProjects: true),
            "externalProjectsCompleted" => await BuildTargetDepartmentRowsAsync(
                tenantId,
                request,
                [JobStatus.Completed],
                cancellationToken,
                isProject: true,
                nonCitizenOnly: true,
                internalOrReporterProjects: true),
            "neighborhoodCompletedRequests" => await BuildNeighborhoodRowsAsync(tenantId, request, JobStatus.Completed, cancellationToken),
            "neighborhoodInProgressRequests" => await BuildNeighborhoodInProgressRowsAsync(tenantId, request, cancellationToken),
            "neighborhoodProcessingRequests" => await BuildNeighborhoodProcessingRowsAsync(tenantId, request, cancellationToken),
            "citizenDepartmentProcessingRequests" => await BuildCitizenDepartmentStatusRowsAsync(
                tenantId, request, CitizenDepartmentDrilldownStatus.ProcessingReceived, cancellationToken),
            "citizenDepartmentInProgressRequests" => await BuildCitizenDepartmentStatusRowsAsync(
                tenantId, request, CitizenDepartmentDrilldownStatus.InProgress, cancellationToken),
            "citizenDepartmentCompletedRequests" => await BuildCitizenDepartmentStatusRowsAsync(
                tenantId, request, CitizenDepartmentDrilldownStatus.Completed, cancellationToken),
            "neighborhoodAllRequests" => await BuildCitizenScopedStatusRowsAsync(
                tenantId, request, neighborhood: request.SliceKey.Trim(), departmentId: null,
                [CitizenDepartmentDrilldownStatus.ProcessingReceived, CitizenDepartmentDrilldownStatus.InProgress, CitizenDepartmentDrilldownStatus.Completed],
                cancellationToken, managerDepartmentScope,
                // Anasayfa - Birimler dilimi VT + birim içi/dışı sayar. IncludeNonCitizenRequests
                // yalnız vatandaş filtresini kaldırır; birim taleplerini vatandaşların yerine koymaz.
                citizenVtOnly: managerDepartmentScope is null && !request.IncludeNonCitizenRequests,
                internalUnitOnly: false),
            "neighborhoodOpenRequests" => await BuildCitizenScopedStatusRowsAsync(
                tenantId, request, neighborhood: request.SliceKey.Trim(), departmentId: null,
                [CitizenDepartmentDrilldownStatus.ProcessingReceived, CitizenDepartmentDrilldownStatus.InProgress],
                cancellationToken),
            "citizenDepartmentAllRequests" => await BuildCitizenScopedStatusRowsAsync(
                tenantId, request, neighborhood: null, departmentId: ParseSliceDepartmentId(request.SliceKey),
                [CitizenDepartmentDrilldownStatus.ProcessingReceived, CitizenDepartmentDrilldownStatus.InProgress, CitizenDepartmentDrilldownStatus.Completed],
                cancellationToken),
            "citizenDepartmentOpenRequests" => await BuildCitizenScopedStatusRowsAsync(
                tenantId, request, neighborhood: null, departmentId: ParseSliceDepartmentId(request.SliceKey),
                [CitizenDepartmentDrilldownStatus.ProcessingReceived, CitizenDepartmentDrilldownStatus.InProgress],
                cancellationToken),
            "citizenRequests" => await BuildCitizenRowsAsync(tenantId, request, cancellationToken),
            "requestTags" => await BuildRequestTagRowsAsync(tenantId, request, cancellationToken),
            "citizenChannels" => await BuildCitizenChannelRowsAsync(tenantId, request, cancellationToken),
            _ => new DashboardChartDrilldownResponse([]),
        };
        return await AttachEdevletCitizenNumbersAsync(response, cancellationToken);
    }

    private enum CitizenDepartmentDrilldownStatus
    {
        ProcessingReceived,
        InProgress,
        Completed,
    }

    private async Task<DashboardChartDrilldownResponse> BuildCitizenDepartmentStatusRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        CitizenDepartmentDrilldownStatus statusFilter,
        CancellationToken cancellationToken)
    {
        if (ParseSliceDepartmentId(request.SliceKey) is not Guid departmentId)
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var now = DateTimeOffset.UtcNow;
        var candidates = await _dbContext.JobDepartments.AsNoTracking()
            .Where(link => link.Role == JobDepartmentRole.Target
                && link.DepartmentId == departmentId
                && link.TenantId == tenantId
                && link.ApprovalStatus != JobApprovalStatus.Rejected
                && link.Job.TenantId == tenantId
                && link.Job.SourceType != JobSourceType.Routine
                && (!request.FromUtc.HasValue || link.Job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || link.Job.CreatedAtUtc <= request.ToUtc.Value))
            .Where(link =>
                link.Job.SourceType == JobSourceType.EDevlet
                || _dbContext.SocialMessages.Any(message =>
                    message.TenantId == tenantId
                    && message.CitizenRequestNumber != null
                    && (message.JobId == link.JobId
                        || (link.Job.SourceRefId.HasValue && message.SocialMessageId == link.Job.SourceRefId.Value))))
            .OrderByDescending(link => link.Job.CreatedAtUtc)
            .Select(link => new
            {
                link.Job.JobId,
                link.Job.JobNumber,
                link.Job.JobNumberYear,
                link.Job.Title,
                link.Job.CreatedAtUtc,
                link.Job.Status,
                link.Job.Priority,
                link.Job.DueDateUtc,
                link.Job.PlannedAtUtc,
                link.Job.CompletedAtUtc,
                link.Job.UpdatedAtUtc,
                link.Job.Neighborhood,
                link.Job.CitizenName,
                link.Job.CitizenPhone,
                TaskCount = _dbContext.Tasks.Count(task => task.JobId == link.JobId
                    && task.CurrentStatus != WorkflowTaskStatus.Completed
                    && task.CurrentStatus != WorkflowTaskStatus.Cancelled
                    && task.CurrentStatus != WorkflowTaskStatus.Rejected),
                CitizenRequestNumber = _dbContext.SocialMessages
                    .Where(message => message.JobId == link.JobId)
                    .Select(message => message.CitizenRequestNumber)
                    .FirstOrDefault(),
                CitizenRequestNumberYear = _dbContext.SocialMessages
                    .Where(message => message.JobId == link.JobId)
                    .Select(message => message.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                SourceChannel = _dbContext.SocialMessages
                    .Where(message => message.JobId == link.JobId)
                    .Select(message => (string?)message.Channel.ToString())
                    .FirstOrDefault(),
            })
            .Take(MaxRows * 3)
            .ToListAsync(cancellationToken);

        var departmentName = await _dbContext.Departments.AsNoTracking()
            .Where(department => department.TenantId == tenantId && department.DepartmentId == departmentId)
            .Select(department => department.Name)
            .FirstOrDefaultAsync(cancellationToken);

        var rows = candidates
            .Where(job =>
            {
                if (job.Status == JobStatus.Completed)
                {
                    return statusFilter == CitizenDepartmentDrilldownStatus.Completed;
                }

                if (job.Status is JobStatus.Cancelled or JobStatus.Rejected or JobStatus.RevisionRequested)
                {
                    return false;
                }

                var display = CitizenVtDashboardClassification.Classify(
                    new CitizenVtDashboardClassification.JobSlice(job.Status, job.DueDateUtc, job.TaskCount),
                    now);
                return statusFilter switch
                {
                    CitizenDepartmentDrilldownStatus.InProgress => display is CitizenVtDashboardClassification.DisplayStatus.InProgress
                        or CitizenVtDashboardClassification.DisplayStatus.Overdue,
                    CitizenDepartmentDrilldownStatus.ProcessingReceived => display == CitizenVtDashboardClassification.DisplayStatus.ProcessingReceived,
                    _ => false,
                };
            })
            .Take(MaxRows)
            .ToList();

        return new DashboardChartDrilldownResponse(rows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
                row.Status.ToString(), departmentName, row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                row.CitizenRequestNumber, row.CitizenRequestNumberYear, row.SourceChannel,
                row.Priority, row.CitizenName, row.CitizenPhone, OpenTaskCount: row.TaskCount, PlannedAtUtc: row.PlannedAtUtc))
            .ToList());
    }

    private async Task<DashboardChartDrilldownResponse> BuildCitizenScopedStatusRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        string? neighborhood,
        Guid? departmentId,
        CitizenDepartmentDrilldownStatus[] statuses,
        CancellationToken cancellationToken,
        Guid[]? scopeDepartmentIds = null,
        bool citizenVtOnly = true,
        bool internalUnitOnly = false)
    {
        if (departmentId is null && string.IsNullOrWhiteSpace(neighborhood))
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var now = DateTimeOffset.UtcNow;
        var includeCompleted = statuses.Contains(CitizenDepartmentDrilldownStatus.Completed);
        var jobQuery = _dbContext.Jobs.AsNoTracking()
            .Where(job => job.TenantId == tenantId
                && job.SourceType != JobSourceType.Routine
                && job.Status != JobStatus.Cancelled
                && job.Status != JobStatus.Rejected
                && job.Status != JobStatus.RevisionRequested
                && (includeCompleted || job.Status != JobStatus.Completed)
                && (neighborhood == null || job.Neighborhood == neighborhood)
                && (departmentId == null
                    || _dbContext.JobDepartments.Any(link => link.JobId == job.JobId
                        && link.TenantId == tenantId
                        && link.Role == JobDepartmentRole.Target
                        && link.ApprovalStatus != JobApprovalStatus.Rejected
                        && link.DepartmentId == departmentId))
                && (scopeDepartmentIds == null
                    || _dbContext.JobDepartments.Any(link => link.JobId == job.JobId
                        && link.TenantId == tenantId
                        && link.Role == JobDepartmentRole.Target
                        && link.ApprovalStatus != JobApprovalStatus.Rejected
                        && scopeDepartmentIds.Contains(link.DepartmentId)))
                && (!request.FromUtc.HasValue || job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || job.CreatedAtUtc <= request.ToUtc.Value));
        if (citizenVtOnly)
        {
            jobQuery = jobQuery.WhereHasCitizenRequestNumber(_dbContext);
        }
        else if (internalUnitOnly)
        {
            jobQuery = jobQuery.WhereIsNotCitizenSourced(_dbContext);
        }

        var candidates = await jobQuery
            .OrderByDescending(job => job.CreatedAtUtc)
            .Select(job => new
            {
                job.JobId,
                job.JobNumber,
                job.JobNumberYear,
                job.Title,
                job.CreatedAtUtc,
                job.Status,
                job.Priority,
                job.DueDateUtc,
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.Neighborhood,
                job.RequestType,
                job.CitizenName,
                job.CitizenPhone,
                OwnerDepartmentName = _dbContext.Departments
                    .Where(department => department.DepartmentId == job.OwnerDepartmentId)
                    .Select(department => (string?)department.Name)
                    .FirstOrDefault(),
                TaskCount = _dbContext.Tasks.Count(task => task.JobId == job.JobId
                    && task.CurrentStatus != WorkflowTaskStatus.Completed
                    && task.CurrentStatus != WorkflowTaskStatus.Cancelled
                    && task.CurrentStatus != WorkflowTaskStatus.Rejected),
                TargetDepartmentId = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId
                        && link.TenantId == tenantId
                        && link.Role == JobDepartmentRole.Target
                        && link.ApprovalStatus != JobApprovalStatus.Rejected)
                    .Select(link => (Guid?)link.DepartmentId)
                    .FirstOrDefault(),
                TargetDepartmentName = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                    .Join(_dbContext.Departments,
                        link => link.DepartmentId,
                        department => department.DepartmentId,
                        (_, department) => (string?)department.Name)
                    .FirstOrDefault(),
                CitizenRequestNumber = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumber)
                    .FirstOrDefault(),
                CitizenRequestNumberYear = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                SourceChannel = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => (string?)message.Channel.ToString())
                    .FirstOrDefault(),
            })
            .Take(MaxRows * 3)
            .ToListAsync(cancellationToken);

        var statusSet = statuses.ToHashSet();
        var rows = candidates
            .Where(job =>
            {
                if (request.OverdueOnly
                    && !CitizenVtDashboardClassification.IsCitizenPieOverdue(job.Status, job.DueDateUtc, job.TaskCount, now))
                {
                    return false;
                }

                if (job.Status == JobStatus.Completed)
                {
                    return statusSet.Contains(CitizenDepartmentDrilldownStatus.Completed);
                }

                if (job.Status is JobStatus.Cancelled or JobStatus.Rejected or JobStatus.RevisionRequested)
                {
                    return false;
                }

                var display = CitizenVtDashboardClassification.Classify(
                    new CitizenVtDashboardClassification.JobSlice(job.Status, job.DueDateUtc, job.TaskCount),
                    now);
                return display switch
                {
                    CitizenVtDashboardClassification.DisplayStatus.InProgress
                        or CitizenVtDashboardClassification.DisplayStatus.Overdue
                        => statusSet.Contains(CitizenDepartmentDrilldownStatus.InProgress),
                    CitizenVtDashboardClassification.DisplayStatus.ProcessingReceived
                        => statusSet.Contains(CitizenDepartmentDrilldownStatus.ProcessingReceived),
                    _ => false,
                };
            })
            .Take(MaxRows)
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
                row.Status.ToString(),
                ResolveNeighborhoodDrilldownDepartmentName(row.RequestType, row.OwnerDepartmentName, row.TargetDepartmentName),
                row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                row.CitizenRequestNumber, row.CitizenRequestNumberYear, row.SourceChannel,
                row.Priority, row.CitizenName, row.CitizenPhone, OpenTaskCount: row.TaskCount, PlannedAtUtc: row.PlannedAtUtc))
            .ToList();

        return new DashboardChartDrilldownResponse(rows);
    }

    private static string? ResolveNeighborhoodDrilldownDepartmentName(
        JobRequestType requestType,
        string? ownerDepartmentName,
        string? targetDepartmentName) =>
        requestType == JobRequestType.InternalUnit
            ? ownerDepartmentName ?? targetDepartmentName
            : targetDepartmentName;

    private static Guid? ParseSliceDepartmentId(string sliceKey)
    {
        var pipeIndex = sliceKey.IndexOf('|');
        var idPart = pipeIndex > 0 ? sliceKey[..pipeIndex] : sliceKey;
        return Guid.TryParse(idPart, out var id) ? id : null;
    }

    private async Task<DashboardChartDrilldownResponse> BuildOwnerDepartmentRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        CancellationToken cancellationToken)
    {
        if (ParseSliceDepartmentId(request.SliceKey) is not Guid departmentId)
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var rows = await _dbContext.Jobs.AsNoTracking()
            .Where(job => job.TenantId == tenantId
                && job.RequestType == JobRequestType.ExternalUnit
                && job.OwnerDepartmentId == departmentId
                && (!request.FromUtc.HasValue || job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || job.CreatedAtUtc <= request.ToUtc.Value))
            .WhereIsNotCitizenSourced(_dbContext)
            .OrderByDescending(job => job.CreatedAtUtc)
            .Take(MaxRows)
            .Select(job => new
            {
                job.JobId,
                job.JobNumber,
                job.JobNumberYear,
                job.Title,
                job.CreatedAtUtc,
                job.Status,
                job.Priority,
                job.DueDateUtc,
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.Neighborhood,
                DestinationDepartmentName = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                    .Join(_dbContext.Departments,
                        link => link.DepartmentId,
                        department => department.DepartmentId,
                        (_, department) => (string?)department.Name)
                    .FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        var departmentName = await _dbContext.Departments.AsNoTracking()
            .Where(department => department.TenantId == tenantId && department.DepartmentId == departmentId)
            .Select(department => department.Name)
            .FirstOrDefaultAsync(cancellationToken);

        return new DashboardChartDrilldownResponse(rows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
                row.Status.ToString(), departmentName, row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                null, null, null, row.Priority, null, null, departmentName, row.DestinationDepartmentName))
            .ToList());
    }

    private async Task<DashboardChartDrilldownResponse> BuildTargetDepartmentRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        IReadOnlyCollection<JobStatus> statuses,
        CancellationToken cancellationToken,
        bool? isProject = null,
        bool nonCitizenOnly = false,
        bool internalOrReporterProjects = false)
    {
        if (ParseSliceDepartmentId(request.SliceKey) is not Guid departmentId)
        {
            return new DashboardChartDrilldownResponse([]);
        }

        List<Guid>? reporterUserIds = null;
        if (internalOrReporterProjects)
        {
            reporterUserIds = await _dbContext.Users.AsNoTracking()
                .Where(user => user.TenantId == tenantId && user.RoleCode == RoleCode.Reporter)
                .Select(user => user.UserId)
                .ToListAsync(cancellationToken);
        }

        var ids = reporterUserIds ?? [];
        var query = internalOrReporterProjects
            ? _dbContext.JobDepartments.AsNoTracking()
                .Where(link => link.DepartmentId == departmentId
                    && link.Job.TenantId == tenantId
                    && statuses.Contains(link.Job.Status)
                    && link.Job.IsProject
                    && (!request.FromUtc.HasValue || link.Job.CreatedAtUtc >= request.FromUtc.Value)
                    && (!request.ToUtc.HasValue || link.Job.CreatedAtUtc <= request.ToUtc.Value)
                    && (
                        (link.Job.RequestType == JobRequestType.InternalUnit && link.Role == JobDepartmentRole.Owner)
                        || (link.Role == JobDepartmentRole.Target
                            && link.Job.RequestType != JobRequestType.InternalUnit
                            && link.Job.CreatedByUserId.HasValue
                            && ids.Contains(link.Job.CreatedByUserId.Value))))
                .WhereJobIsNotCitizenSourced(_dbContext)
            : _dbContext.JobDepartments.AsNoTracking()
                .Where(link => link.Role == JobDepartmentRole.Target
                    && link.DepartmentId == departmentId
                    && link.Job.TenantId == tenantId
                    && (nonCitizenOnly || link.Job.RequestType == JobRequestType.ExternalUnit)
                    && statuses.Contains(link.Job.Status)
                    && (!isProject.HasValue || link.Job.IsProject == isProject.Value)
                    && (!request.FromUtc.HasValue || link.Job.CreatedAtUtc >= request.FromUtc.Value)
                    && (!request.ToUtc.HasValue || link.Job.CreatedAtUtc <= request.ToUtc.Value))
                .WhereJobIsNotCitizenSourced(_dbContext);

        var rows = await query
            .OrderByDescending(link => link.Job.CreatedAtUtc)
            .Take(MaxRows)
            .Select(link => new
            {
                link.Job.JobId,
                link.Job.JobNumber,
                link.Job.JobNumberYear,
                link.Job.Title,
                link.Job.CreatedAtUtc,
                link.Job.Status,
                link.Job.Priority,
                link.Job.DueDateUtc,
                link.Job.PlannedAtUtc,
                link.Job.CompletedAtUtc,
                link.Job.UpdatedAtUtc,
                link.Job.Neighborhood,
                link.Job.OwnerDepartmentId,
            })
            .ToListAsync(cancellationToken);

        var departmentName = await _dbContext.Departments.AsNoTracking()
            .Where(department => department.TenantId == tenantId && department.DepartmentId == departmentId)
            .Select(department => department.Name)
            .FirstOrDefaultAsync(cancellationToken);

        var ownerIds = rows.Select(row => row.OwnerDepartmentId).Distinct().ToArray();
        var ownerNames = ownerIds.Length == 0
            ? new Dictionary<Guid, string>()
            : await _dbContext.Departments.AsNoTracking()
                .Where(department => department.TenantId == tenantId && ownerIds.Contains(department.DepartmentId))
                .ToDictionaryAsync(department => department.DepartmentId, department => department.Name, cancellationToken);

        return new DashboardChartDrilldownResponse(rows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
                row.Status.ToString(), departmentName, row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                null, null, null, row.Priority, null, null,
                ownerNames.GetValueOrDefault(row.OwnerDepartmentId),
                departmentName))
            .ToList());
    }

    private async Task<DashboardChartDrilldownResponse> BuildNeighborhoodRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        JobStatus status,
        CancellationToken cancellationToken)
    {
        var neighborhood = request.SliceKey.Trim();
        if (neighborhood.Length == 0)
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var rows = await _dbContext.Jobs.AsNoTracking()
            .Where(job => job.TenantId == tenantId
                && job.Status == status
                && job.SourceType != JobSourceType.Routine
                && job.Neighborhood == neighborhood
                && (!request.FromUtc.HasValue || job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || job.CreatedAtUtc <= request.ToUtc.Value))
            // Mahalle drilldown'ı yalnız VT (Vatandaş Talebi) job'larını gösterir (card #1845).
            .WhereHasCitizenRequestNumber(_dbContext)
            .OrderByDescending(job => job.CreatedAtUtc)
            .Take(MaxRows)
            .Select(job => new
            {
                job.JobId,
                job.JobNumber,
                job.JobNumberYear,
                job.Title,
                job.CreatedAtUtc,
                job.Status,
                job.Priority,
                job.DueDateUtc,
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.Neighborhood,
                job.CitizenName,
                job.CitizenPhone,
                // Talep Yapılan Birim = hedef birim (#6a6d8a66).
                TargetDepartmentName = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                    .Join(_dbContext.Departments,
                        link => link.DepartmentId,
                        department => department.DepartmentId,
                        (_, department) => (string?)department.Name)
                    .FirstOrDefault(),
                CitizenRequestNumber = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumber)
                    .FirstOrDefault(),
                CitizenRequestNumberYear = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                SourceChannel = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => (string?)message.Channel.ToString())
                    .FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        return new DashboardChartDrilldownResponse(rows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
                row.Status.ToString(), row.TargetDepartmentName, row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                row.CitizenRequestNumber, row.CitizenRequestNumberYear, row.SourceChannel,
                row.Priority, row.CitizenName, row.CitizenPhone))
            .ToList());
    }

    private async Task<DashboardChartDrilldownResponse> BuildNeighborhoodProcessingRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        CancellationToken cancellationToken)
    {
        var neighborhood = request.SliceKey.Trim();
        if (neighborhood.Length == 0)
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var now = DateTimeOffset.UtcNow;
        var candidates = await _dbContext.Jobs.AsNoTracking()
            .Where(job => job.TenantId == tenantId
                && job.SourceType != JobSourceType.Routine
                && job.Neighborhood == neighborhood
                && job.Status != JobStatus.Completed
                && job.Status != JobStatus.Cancelled
                && job.Status != JobStatus.Rejected
                && job.Status != JobStatus.RevisionRequested
                && (!request.FromUtc.HasValue || job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || job.CreatedAtUtc <= request.ToUtc.Value))
            // Mahalle drilldown'ı yalnız VT (Vatandaş Talebi) job'larını gösterir (card #1845).
            .WhereHasCitizenRequestNumber(_dbContext)
            .OrderByDescending(job => job.CreatedAtUtc)
            .Select(job => new
            {
                job.JobId,
                job.JobNumber,
                job.JobNumberYear,
                job.Title,
                job.CreatedAtUtc,
                job.Status,
                job.Priority,
                job.DueDateUtc,
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.Neighborhood,
                job.CitizenName,
                job.CitizenPhone,
                TaskCount = _dbContext.Tasks.Count(task => task.JobId == job.JobId
                    && task.CurrentStatus != WorkflowTaskStatus.Completed
                    && task.CurrentStatus != WorkflowTaskStatus.Cancelled
                    && task.CurrentStatus != WorkflowTaskStatus.Rejected),
                TargetDepartmentName = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                    .Join(_dbContext.Departments,
                        link => link.DepartmentId,
                        department => department.DepartmentId,
                        (_, department) => (string?)department.Name)
                    .FirstOrDefault(),
                CitizenRequestNumber = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumber)
                    .FirstOrDefault(),
                CitizenRequestNumberYear = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                SourceChannel = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => (string?)message.Channel.ToString())
                    .FirstOrDefault(),
            })
            .Take(MaxRows * 3)
            .ToListAsync(cancellationToken);

        var rows = candidates
            .Where(job =>
                CitizenVtDashboardClassification.Classify(
                    new CitizenVtDashboardClassification.JobSlice(job.Status, job.DueDateUtc, job.TaskCount),
                    now) == CitizenVtDashboardClassification.DisplayStatus.ProcessingReceived)
            .Take(MaxRows)
            .ToList();

        return new DashboardChartDrilldownResponse(rows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
                row.Status.ToString(), row.TargetDepartmentName, row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                row.CitizenRequestNumber, row.CitizenRequestNumberYear, row.SourceChannel,
                row.Priority, row.CitizenName, row.CitizenPhone, OpenTaskCount: row.TaskCount, PlannedAtUtc: row.PlannedAtUtc))
            .ToList());
    }

    /// <summary>
    /// Mahallelerde Yapılmakta — Yapılmakta + Son Tarihi Geçmiş; İşleme Alınan yok (#2605).
    /// </summary>
    private async Task<DashboardChartDrilldownResponse> BuildNeighborhoodInProgressRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        CancellationToken cancellationToken)
    {
        var neighborhood = request.SliceKey.Trim();
        if (neighborhood.Length == 0)
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var now = DateTimeOffset.UtcNow;
        var candidates = await _dbContext.Jobs.AsNoTracking()
            .Where(job => job.TenantId == tenantId
                && job.SourceType != JobSourceType.Routine
                && job.Neighborhood == neighborhood
                && job.Status != JobStatus.Completed
                && job.Status != JobStatus.Cancelled
                && job.Status != JobStatus.Rejected
                && job.Status != JobStatus.RevisionRequested
                && (!request.FromUtc.HasValue || job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || job.CreatedAtUtc <= request.ToUtc.Value))
            .WhereHasCitizenRequestNumber(_dbContext)
            .OrderByDescending(job => job.CreatedAtUtc)
            .Select(job => new
            {
                job.JobId,
                job.JobNumber,
                job.JobNumberYear,
                job.Title,
                job.CreatedAtUtc,
                job.Status,
                job.Priority,
                job.DueDateUtc,
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.Neighborhood,
                job.CitizenName,
                job.CitizenPhone,
                TaskCount = _dbContext.Tasks.Count(task => task.JobId == job.JobId
                    && task.CurrentStatus != WorkflowTaskStatus.Completed
                    && task.CurrentStatus != WorkflowTaskStatus.Cancelled
                    && task.CurrentStatus != WorkflowTaskStatus.Rejected),
                TargetDepartmentName = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                    .Join(_dbContext.Departments,
                        link => link.DepartmentId,
                        department => department.DepartmentId,
                        (_, department) => (string?)department.Name)
                    .FirstOrDefault(),
                CitizenRequestNumber = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumber)
                    .FirstOrDefault(),
                CitizenRequestNumberYear = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                SourceChannel = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => (string?)message.Channel.ToString())
                    .FirstOrDefault(),
            })
            .Take(MaxRows * 3)
            .ToListAsync(cancellationToken);

        var rows = candidates
            .Where(job =>
                CitizenVtDashboardClassification.IsInProgressBucket(
                    new CitizenVtDashboardClassification.JobSlice(job.Status, job.DueDateUtc, job.TaskCount),
                    now))
            .Take(MaxRows)
            .ToList();

        return new DashboardChartDrilldownResponse(rows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
                row.Status.ToString(), row.TargetDepartmentName, row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                row.CitizenRequestNumber, row.CitizenRequestNumberYear, row.SourceChannel,
                row.Priority, row.CitizenName, row.CitizenPhone, OpenTaskCount: row.TaskCount, PlannedAtUtc: row.PlannedAtUtc))
            .ToList());
    }

    /// <summary>Talep Etiketi pie dilimi → aynı etiketli VT talepleri (card #1860).</summary>
    private async Task<DashboardChartDrilldownResponse> BuildRequestTagRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        CancellationToken cancellationToken)
    {
        var tag = request.SliceKey.Trim();
        if (tag.Length == 0)
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var jobs = _dbContext.Jobs.AsNoTracking()
            .Where(job => job.TenantId == tenantId
                && (!request.FromUtc.HasValue || job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || job.CreatedAtUtc <= request.ToUtc.Value));
        jobs = request.RequestTagStatus switch
        {
            RequestTagDashboardFilter.InProgress => jobs.Where(job => job.Status == JobStatus.Active),
            RequestTagDashboardFilter.Completed => jobs.Where(job => job.Status == JobStatus.Completed),
            _ => jobs,
        };

        var taggedRows = await _dbContext.SocialMessages
            .AsNoTracking()
            .Where(message => message.TenantId == tenantId
                && message.JobId.HasValue
                && message.CitizenRequestNumber != null)
            .Join(
                jobs,
                message => message.JobId!.Value,
                job => job.JobId,
                (message, job) => new
                {
                    job.JobId,
                    job.Status,
                    job.DueDateUtc,
                    TaskCount = _dbContext.Tasks.Count(task => task.JobId == job.JobId
                        && task.CurrentStatus != WorkflowTaskStatus.Completed
                        && task.CurrentStatus != WorkflowTaskStatus.Cancelled
                        && task.CurrentStatus != WorkflowTaskStatus.Rejected),
                    message.Category,
                    ConversationLabel = message.CitizenConversationId.HasValue
                        ? _dbContext.CitizenConversations
                            .Where(conversation => conversation.CitizenConversationId == message.CitizenConversationId.Value)
                            .Select(conversation => conversation.Label)
                            .FirstOrDefault()
                        : null,
                })
            .ToListAsync(cancellationToken);

        var tagNow = DateTimeOffset.UtcNow;
        var matchingJobIds = taggedRows
            .Where(row => !request.OverdueOnly
                || CitizenVtDashboardClassification.IsCitizenPieOverdue(row.Status, row.DueDateUtc, row.TaskCount, tagNow))
            .Select(row => new
            {
                row.JobId,
                Tag = string.IsNullOrWhiteSpace(row.Category) ? row.ConversationLabel : row.Category,
            })
            .Where(row => !string.IsNullOrWhiteSpace(row.Tag)
                && string.Equals(row.Tag.Trim(), tag, StringComparison.OrdinalIgnoreCase))
            .Select(row => row.JobId)
            .Distinct()
            .ToList();

        if (matchingJobIds.Count == 0)
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var rows = await _dbContext.Jobs.AsNoTracking()
            .Where(job => matchingJobIds.Contains(job.JobId))
            .OrderByDescending(job => job.CreatedAtUtc)
            .Take(MaxRows)
            .Select(job => new
            {
                job.JobId,
                job.JobNumber,
                job.JobNumberYear,
                job.Title,
                job.CreatedAtUtc,
                job.Status,
                job.Priority,
                job.DueDateUtc,
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.Neighborhood,
                job.CitizenName,
                job.CitizenPhone,
                OwnerDepartmentName = _dbContext.Departments
                    .Where(department => department.DepartmentId == job.OwnerDepartmentId)
                    .Select(department => (string?)department.Name)
                    .FirstOrDefault(),
                TargetDepartmentName = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId
                        && link.TenantId == tenantId
                        && link.Role == JobDepartmentRole.Target
                        && link.ApprovalStatus != JobApprovalStatus.Rejected)
                    .Join(_dbContext.Departments,
                        link => link.DepartmentId,
                        department => department.DepartmentId,
                        (_, department) => (string?)department.Name)
                    .FirstOrDefault(),
                CitizenRequestNumber = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumber)
                    .FirstOrDefault(),
                CitizenRequestNumberYear = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                SourceChannel = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => (string?)message.Channel.ToString())
                    .FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        return new DashboardChartDrilldownResponse(rows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
                row.Status.ToString(), row.OwnerDepartmentName, row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                row.CitizenRequestNumber, row.CitizenRequestNumberYear, row.SourceChannel,
                row.Priority, row.CitizenName, row.CitizenPhone,
                row.OwnerDepartmentName, row.TargetDepartmentName))
            .ToList());
    }

    private async Task<DashboardChartDrilldownResponse> BuildCitizenRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        CancellationToken cancellationToken)
    {
        var now = DateTimeOffset.UtcNow;
        var candidates = await _dbContext.Jobs.AsNoTracking()
            .Where(job => job.TenantId == tenantId
                && (!request.FromUtc.HasValue || job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || job.CreatedAtUtc <= request.ToUtc.Value))
            // Vatandaş Talepleri drilldown'ı yalnız VT numaralı job'ları gösterir (#r546).
            .WhereHasCitizenRequestNumber(_dbContext)
            .OrderByDescending(job => job.CreatedAtUtc)
            .Select(job => new
            {
                job.JobId,
                job.JobNumber,
                job.JobNumberYear,
                job.Title,
                job.CreatedAtUtc,
                job.Status,
                job.Priority,
                job.DueDateUtc,
                job.PlannedAtUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.Neighborhood,
                job.CitizenName,
                job.CitizenPhone,
                TaskCount = _dbContext.Tasks.Count(task => task.JobId == job.JobId
                    && task.CurrentStatus != WorkflowTaskStatus.Completed
                    && task.CurrentStatus != WorkflowTaskStatus.Cancelled
                    && task.CurrentStatus != WorkflowTaskStatus.Rejected),
                TargetDepartmentName = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                    .Join(_dbContext.Departments,
                        link => link.DepartmentId,
                        department => department.DepartmentId,
                        (link, department) => (string?)department.Name)
                    .FirstOrDefault(),
                CitizenRequestNumber = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumber)
                    .FirstOrDefault(),
                CitizenRequestNumberYear = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => message.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                SourceChannel = _dbContext.SocialMessages
                    .Where(message => message.JobId == job.JobId)
                    .Select(message => (string?)message.Channel.ToString())
                    .FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        // Dilim eşleşmesi grafikteki sınıflandırmayla birebir aynıdır (BuildCitizenRequestsChart).
        var filtered = candidates.Where(job => request.SliceKey switch
        {
            "dashboard.chart.completed" => job.Status == JobStatus.Completed,
            "dashboard.chart.cancelled" => job.Status is JobStatus.Cancelled or JobStatus.Rejected or JobStatus.RevisionRequested,
            "dashboard.chart.overdue" => job.Status is not (JobStatus.Completed or JobStatus.Cancelled or JobStatus.Rejected or JobStatus.RevisionRequested)
                && job.DueDateUtc.HasValue && job.DueDateUtc.Value < now
                && !CitizenVtDashboardClassification.IsOpenPlanned(job.Status, job.PlannedAtUtc, job.TaskCount),
            "dashboard.chart.inProgress" => job.Status == JobStatus.Active
                && job.TaskCount > 0
                && !(job.DueDateUtc.HasValue && job.DueDateUtc.Value < now),
            "dashboard.chart.citizenPlanned" => CitizenVtDashboardClassification.IsOpenPlanned(job.Status, job.PlannedAtUtc, job.TaskCount),
            "dashboard.chart.citizenProcessingReceived" => job.Status is not (JobStatus.Completed or JobStatus.Cancelled or JobStatus.Rejected or JobStatus.RevisionRequested)
                && !(job.DueDateUtc.HasValue && job.DueDateUtc.Value < now)
                && !(job.Status == JobStatus.Active && job.TaskCount > 0)
                && !CitizenVtDashboardClassification.IsOpenPlanned(job.Status, job.PlannedAtUtc, job.TaskCount),
            _ => false,
        })
        .Take(MaxRows)
        .Select(row => new DashboardChartDrilldownRow(
            row.JobId, row.JobNumber, row.JobNumberYear, row.Title, row.CreatedAtUtc,
            row.Status.ToString(), row.TargetDepartmentName, row.Neighborhood,
            ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
            row.CitizenRequestNumber, row.CitizenRequestNumberYear, row.SourceChannel,
            row.Priority, row.CitizenName, row.CitizenPhone, OpenTaskCount: row.TaskCount, PlannedAtUtc: row.PlannedAtUtc))
        .ToList();

        return new DashboardChartDrilldownResponse(filtered);
    }

    /// <summary>
    /// Vatandaş Talep Kanalları dilimi — pie ile aynı kapsam (Reporter birim filtresi yok) (#6a6d0181).
    /// Title alanında Talep Etiketi (Category / ConversationLabel) taşınır.
    /// </summary>
    private async Task<DashboardChartDrilldownResponse> BuildCitizenChannelRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        CancellationToken cancellationToken)
    {
        var linkedCitizenMessages = _dbContext.SocialMessages
            .AsNoTracking()
            .Where(message => message.TenantId == tenantId
                && message.JobId.HasValue
                && message.CitizenRequestNumber != null);

        var linkedCitizenJobIds = linkedCitizenMessages.Select(message => message.JobId!.Value);

        var citizenJobs = _dbContext.Jobs
            .AsNoTracking()
            .Where(job => job.TenantId == tenantId
                && (job.RequestType == JobRequestType.Citizen
                    || job.SourceType == JobSourceType.SocialMessage
                    || job.SourceType == JobSourceType.CitizenRequest
                    || job.SourceType == JobSourceType.EDevlet
                    || linkedCitizenJobIds.Contains(job.JobId))
                && (!request.FromUtc.HasValue || job.CreatedAtUtc >= request.FromUtc.Value)
                && (!request.ToUtc.HasValue || job.CreatedAtUtc <= request.ToUtc.Value));

        if (request.OverdueOnly)
        {
            var channelNow = DateTimeOffset.UtcNow;
            var overdueCandidates = await citizenJobs
                .Select(job => new
                {
                    job.JobId,
                    job.Status,
                    job.DueDateUtc,
                    TaskCount = _dbContext.Tasks.Count(task => task.JobId == job.JobId
                        && task.CurrentStatus != WorkflowTaskStatus.Completed
                        && task.CurrentStatus != WorkflowTaskStatus.Cancelled
                        && task.CurrentStatus != WorkflowTaskStatus.Rejected),
                })
                .ToListAsync(cancellationToken);
            var overdueJobIds = overdueCandidates
                .Where(job => CitizenVtDashboardClassification.IsCitizenPieOverdue(
                    job.Status, job.DueDateUtc, job.TaskCount, channelNow))
                .Select(job => job.JobId)
                .ToList();
            citizenJobs = citizenJobs.Where(job => overdueJobIds.Contains(job.JobId));
        }

        if (request.SliceKey.Equals("sourceType.EDevlet", StringComparison.OrdinalIgnoreCase))
        {
            return await BuildEDevletChannelRowsAsync(tenantId, request, citizenJobs, cancellationToken);
        }

        // sourceType.EDevlet yukarıda ele alınır. Kanal adı çözülemezse boş dönmek
        // o kontrolden önce olursa e-Devlet dilimi hiç listelenmez.
        var channelName = request.SliceKey.StartsWith("channel.", StringComparison.Ordinal)
            ? request.SliceKey["channel.".Length..]
            : null;
        if (string.IsNullOrWhiteSpace(channelName)
            || !Enum.TryParse<SocialChannel>(channelName, ignoreCase: true, out var channel))
        {
            return new DashboardChartDrilldownResponse([]);
        }

        var socialRows = await linkedCitizenMessages
            .Where(message => message.Channel == channel)
            .Join(
                citizenJobs,
                message => message.JobId!.Value,
                job => job.JobId,
                (message, job) => new
                {
                    job.JobId,
                    job.JobNumber,
                    job.JobNumberYear,
                    job.Title,
                    job.CreatedAtUtc,
                    job.Status,
                    job.Priority,
                    job.DueDateUtc,
                    job.CompletedAtUtc,
                    job.UpdatedAtUtc,
                    job.Neighborhood,
                    job.CitizenName,
                    job.CitizenPhone,
                    message.CitizenRequestNumber,
                    message.CitizenRequestNumberYear,
                    SourceChannel = message.Channel.ToString(),
                    Tag = string.IsNullOrWhiteSpace(message.Category)
                        ? (message.CitizenConversationId.HasValue
                            ? _dbContext.CitizenConversations
                                .Where(conversation => conversation.CitizenConversationId == message.CitizenConversationId.Value)
                                .Select(conversation => conversation.Label)
                                .FirstOrDefault()
                            : null)
                        : message.Category,
                    TargetDepartmentName = _dbContext.JobDepartments
                        .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                        .Join(_dbContext.Departments,
                            link => link.DepartmentId,
                            department => department.DepartmentId,
                            (_, department) => (string?)department.Name)
                        .FirstOrDefault()
                        ?? _dbContext.Departments
                            .Where(department => department.DepartmentId == message.AssignedDepartmentId)
                            .Select(department => (string?)department.Name)
                            .FirstOrDefault(),
                })
            .OrderByDescending(row => row.CreatedAtUtc)
            .Take(MaxRows)
            .ToListAsync(cancellationToken);

        // Grafikteki unlinked Phone eşlemesi (SocialMessage kaynağı → Çağrı).
        if (channel == SocialChannel.Phone && socialRows.Count < MaxRows)
        {
            var linkedIds = socialRows.Select(row => row.JobId).ToHashSet();
            var unlinked = await citizenJobs
                .Where(job => !linkedCitizenMessages.Any(message => message.JobId == job.JobId)
                    && job.SourceType == JobSourceType.SocialMessage
                    && job.RequestType == JobRequestType.Citizen
                    && !linkedIds.Contains(job.JobId))
                .OrderByDescending(job => job.CreatedAtUtc)
                .Take(MaxRows - socialRows.Count)
                .Select(job => new
                {
                    job.JobId,
                    job.JobNumber,
                    job.JobNumberYear,
                    job.Title,
                    job.CreatedAtUtc,
                    job.Status,
                    job.Priority,
                    job.DueDateUtc,
                    job.CompletedAtUtc,
                    job.UpdatedAtUtc,
                    job.Neighborhood,
                    job.CitizenName,
                    job.CitizenPhone,
                    CitizenRequestNumber = (int?)null,
                    CitizenRequestNumberYear = (int?)null,
                    SourceChannel = SocialChannel.Phone.ToString(),
                    Tag = (string?)null,
                    TargetDepartmentName = _dbContext.JobDepartments
                        .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                        .Join(_dbContext.Departments,
                            link => link.DepartmentId,
                            department => department.DepartmentId,
                            (_, department) => (string?)department.Name)
                        .FirstOrDefault(),
                })
                .ToListAsync(cancellationToken);

            socialRows = socialRows
                .Concat(unlinked)
                .OrderByDescending(row => row.CreatedAtUtc)
                .Take(MaxRows)
                .ToList();
        }

        return new DashboardChartDrilldownResponse(socialRows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId, row.JobNumber, row.JobNumberYear,
                // VT grid Talep Etiketi sütunu için etiket; yoksa iş başlığı.
                string.IsNullOrWhiteSpace(row.Tag) ? row.Title : row.Tag!.Trim(),
                row.CreatedAtUtc,
                row.Status.ToString(), row.TargetDepartmentName, row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc), row.DueDateUtc,
                row.CitizenRequestNumber, row.CitizenRequestNumberYear, row.SourceChannel,
                row.Priority, row.CitizenName, row.CitizenPhone))
            .ToList());
    }

    private async Task<DashboardChartDrilldownResponse> BuildEDevletChannelRowsAsync(
        Guid tenantId,
        GetDashboardChartDrilldownQuery request,
        IQueryable<Job> citizenJobs,
        CancellationToken cancellationToken)
    {
        var jobs = citizenJobs.Where(job => job.SourceType == JobSourceType.EDevlet);
        var context = _tenantContextAccessor.GetCurrent();
        if (context.RoleCode == "Manager" && context.UserId.HasValue)
        {
            var actor = await _dbContext.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(user => user.UserId == context.UserId.Value && user.TenantId == tenantId && user.IsActive, cancellationToken);
            var seesTenantWide = request.ReporterOverview
                && actor is not null
                && UserRoleAccess.HasRole(actor, RoleCode.Reporter);
            if (!seesTenantWide)
            {
                var scopedDepartmentIds = actor is null
                    ? Array.Empty<Guid>()
                    : await UserDepartmentAccess.GetScopedDepartmentIdsAsync(
                        _dbContext,
                        tenantId,
                        actor,
                        context.ActiveDepartmentId,
                        cancellationToken);
                if (scopedDepartmentIds.Length == 0)
                {
                    return new DashboardChartDrilldownResponse([]);
                }

                jobs = jobs.Where(job => scopedDepartmentIds.Contains(job.OwnerDepartmentId)
                    || _dbContext.JobDepartments.Any(link => link.JobId == job.JobId
                        && link.Role == JobDepartmentRole.Target
                        && scopedDepartmentIds.Contains(link.DepartmentId)));
            }
        }

        var rows = await jobs
            .OrderByDescending(job => job.CreatedAtUtc)
            .Take(MaxRows)
            .Select(job => new
            {
                job.JobId,
                job.JobNumber,
                job.JobNumberYear,
                job.Title,
                job.CreatedAtUtc,
                job.Status,
                job.Priority,
                job.DueDateUtc,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.Neighborhood,
                job.CitizenName,
                job.CitizenPhone,
                BasvuruNumber = _dbContext.EDevletBasvurular
                    .Where(item => item.JobId == job.JobId)
                    .Select(item => item.CitizenRequestNumber)
                    .FirstOrDefault(),
                BasvuruYear = _dbContext.EDevletBasvurular
                    .Where(item => item.JobId == job.JobId)
                    .Select(item => item.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                NoticeNumber = _dbContext.BilgilendirmeIstekleri
                    .Where(item => item.JobId == job.JobId)
                    .Select(item => item.CitizenRequestNumber)
                    .FirstOrDefault(),
                NoticeYear = _dbContext.BilgilendirmeIstekleri
                    .Where(item => item.JobId == job.JobId)
                    .Select(item => item.CitizenRequestNumberYear)
                    .FirstOrDefault(),
                TargetDepartmentName = _dbContext.JobDepartments
                    .Where(link => link.JobId == job.JobId && link.Role == JobDepartmentRole.Target)
                    .Join(_dbContext.Departments,
                        link => link.DepartmentId,
                        department => department.DepartmentId,
                        (_, department) => (string?)department.Name)
                    .FirstOrDefault(),
            })
            .ToListAsync(cancellationToken);

        return new DashboardChartDrilldownResponse(rows
            .Select(row => new DashboardChartDrilldownRow(
                row.JobId,
                row.JobNumber,
                row.JobNumberYear,
                row.Title,
                row.CreatedAtUtc,
                row.Status.ToString(),
                row.TargetDepartmentName,
                row.Neighborhood,
                ResolveTerminalDate(row.Status, row.CompletedAtUtc, row.UpdatedAtUtc),
                row.DueDateUtc,
                row.BasvuruNumber ?? row.NoticeNumber,
                row.BasvuruYear ?? row.NoticeYear,
                SocialChannel.EDevlet.ToString(),
                row.Priority,
                row.CitizenName,
                row.CitizenPhone))
            .ToList());
    }

    private async Task<DashboardChartDrilldownResponse> AttachEdevletCitizenNumbersAsync(
        DashboardChartDrilldownResponse response,
        CancellationToken cancellationToken)
    {
        var missingIds = response.Rows
            .Where(row => row.CitizenRequestNumber is null)
            .Select(row => row.JobId)
            .Distinct()
            .ToArray();
        if (missingIds.Length == 0)
        {
            return response;
        }

        var basvuruByJob = await _dbContext.EDevletBasvurular.AsNoTracking()
            .Where(entity => entity.JobId.HasValue && missingIds.Contains(entity.JobId.Value))
            .Select(entity => new
            {
                JobId = entity.JobId!.Value,
                entity.CitizenRequestNumber,
                entity.CitizenRequestNumberYear,
            })
            .ToListAsync(cancellationToken);
        var noticeByJob = await _dbContext.BilgilendirmeIstekleri.AsNoTracking()
            .Where(entity => entity.JobId.HasValue && missingIds.Contains(entity.JobId.Value))
            .Select(entity => new
            {
                JobId = entity.JobId!.Value,
                entity.CitizenRequestNumber,
                entity.CitizenRequestNumberYear,
            })
            .ToListAsync(cancellationToken);

        var numbers = basvuruByJob
            .Concat(noticeByJob)
            .GroupBy(item => item.JobId)
            .ToDictionary(
                group => group.Key,
                group => group.FirstOrDefault(item => item.CitizenRequestNumber is not null) ?? group.First());

        if (numbers.Count == 0)
        {
            return response;
        }

        return new DashboardChartDrilldownResponse(response.Rows
            .Select(row =>
            {
                if (row.CitizenRequestNumber is not null || !numbers.TryGetValue(row.JobId, out var match))
                {
                    return row;
                }

                return row with
                {
                    CitizenRequestNumber = match.CitizenRequestNumber ?? row.CitizenRequestNumber,
                    CitizenRequestNumberYear = match.CitizenRequestNumberYear ?? row.CitizenRequestNumberYear,
                    SourceChannel = row.SourceChannel ?? SocialChannel.EDevlet.ToString(),
                };
            })
            .ToList());
    }

    private static DateTimeOffset? ResolveTerminalDate(
        JobStatus status,
        DateTimeOffset? completedAtUtc,
        DateTimeOffset? updatedAtUtc)
    {
        return status switch
        {
            JobStatus.Completed => completedAtUtc,
            JobStatus.Cancelled or JobStatus.Rejected or JobStatus.RevisionRequested => updatedAtUtc,
            _ => null,
        };
    }
}
