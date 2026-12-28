using CityCommunicationCenter.Application;
using CityCommunicationCenter.Application.Features.Jobs;
using Mediator;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Application.Features.Tasks;
using CityCommunicationCenter.Application.Features.Users;
using CityCommunicationCenter.Shared.Contracts;

namespace CityCommunicationCenter.Api.Services;

public sealed class IncomingRequestsGridComposer
{
    private readonly IMediator _sender;

    public IncomingRequestsGridComposer(IMediator sender)
    {
        _sender = sender;
    }

    public async Task<IReadOnlyList<IncomingRequestGridRow>> BuildAsync(
        TenantContext context,
        CancellationToken cancellationToken)
    {
        var tasks = await _sender.Send(new GetTasksQuery("all"), cancellationToken);
        var jobs = await _sender.Send(new GetJobsQuery("my-department"), cancellationToken);
        var users = await _sender.Send(new GetUsersQuery(), cancellationToken);
        var social = await _sender.Send(new GetSocialMessagesQuery(), cancellationToken);
        var activeDeptId = context.ActiveDepartmentId;
        var socialByJobId = social
            .Where(message => message.JobId is not null)
            .GroupBy(message => message.JobId!.Value)
            .ToDictionary(group => group.Key, group => group.First());

        var internalTasks = tasks.Where(task => task.JobRequestType == "InternalUnit").ToList();
        var jobIdsWithTasks = internalTasks.Select(task => task.JobId).ToHashSet();
        var rows = new List<IncomingRequestGridRow>();
        rows.AddRange(internalTasks.Select(ToInternalRow));
        rows.AddRange(jobs
            .Where(job => job.RequestType == "InternalUnit" && !jobIdsWithTasks.Contains(job.JobId))
            .Select(ToPendingInternalJobRow));
        rows.AddRange(jobs
            .Where(job => (job.RequestType is "ExternalUnit" or "Citizen") && IsIncomingExternalForActiveDept(job, activeDeptId))
            .Select(job => ToExternalRow(job, activeDeptId, socialByJobId, users)));

        return rows
            .OrderByDescending(row => row.CreatedAtUtc ?? DateTimeOffset.MinValue)
            .ToList();
    }

    public static IReadOnlyList<IncomingRequestGridRow> ApplyView(
        IReadOnlyList<IncomingRequestGridRow> rows,
        GridListRequest request)
    {
        IEnumerable<IncomingRequestGridRow> result = rows;
        var view = string.IsNullOrWhiteSpace(request.View) ? "pending-approval" : request.View;
        result = result.Where(row => MatchesStatus(row, view));

        if (string.Equals(request.Kind, "internal", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(row => row.Kind == "internal");
        }
        else if (string.Equals(request.Kind, "external", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(row => row.Kind == "external");
        }

        if (!string.IsNullOrWhiteSpace(request.Channel))
        {
            result = result.Where(row => ChannelsMatch(row.SourceChannel, request.Channel));
        }

        if (request.OverdueOnly)
        {
            result = result.Where(row => MatchesStatus(row, "overdue"));
        }

        return result.ToList();
    }

    public static IReadOnlyDictionary<string, int> ChipCounts(
        IReadOnlyList<IncomingRequestGridRow> rows,
        GridListRequest request)
    {
        var views = new[]
        {
            "pending-approval", "approved", "in-progress", "overdue", "planned",
            "completed", "cancelled", "processing-received", "all",
        };
        var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        foreach (var view in views)
        {
            var viewRequest = request with { View = view, OverdueOnly = false };
            counts[view] = GridListPager.ApplyCommonFilters(ApplyView(rows, viewRequest), viewRequest, DisplayValue).Count;
        }

        return counts;
    }

    public static string DisplayValue(IncomingRequestGridRow row, string key)
    {
        if (string.Equals(key, "status", StringComparison.OrdinalIgnoreCase))
        {
            return StatusLabel(row);
        }

        if (string.Equals(key, "priority", StringComparison.OrdinalIgnoreCase))
        {
            return row.Priority switch
            {
                "Low" => "Düşük",
                "Normal" => "Normal",
                "High" => "Yüksek",
                "Critical" => "Kritik",
                _ => row.Priority,
            };
        }

        if (string.Equals(key, "createdBy", StringComparison.OrdinalIgnoreCase))
        {
            return string.Join(' ', new[] { row.DepartmentName, row.CreatedBy }.Where(value => !string.IsNullOrWhiteSpace(value)));
        }

        if (string.Equals(key, "forwardReason", StringComparison.OrdinalIgnoreCase))
        {
            return string.Join(' ', new[] { row.ForwardSourceDepartmentName, row.ForwardReason }.Where(value => !string.IsNullOrWhiteSpace(value)));
        }

        if (string.Equals(key, "cancelReturnStatus", StringComparison.OrdinalIgnoreCase))
        {
            return "İptal";
        }

        if (string.Equals(key, "pendingApprovalSort", StringComparison.OrdinalIgnoreCase))
        {
            var raw = string.Equals(row.Kind, "external", StringComparison.OrdinalIgnoreCase)
                ? row.OwnerApprovedAtUtc ?? row.ApprovedAtUtc ?? row.CreatedAtUtc
                : row.CreatedAtUtc;
            return raw?.ToString("O") ?? string.Empty;
        }

        var property = typeof(IncomingRequestGridRow).GetProperty(key, System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.IgnoreCase);
        return Convert.ToString(property?.GetValue(row)) ?? string.Empty;
    }

    private static IncomingRequestGridRow ToInternalRow(TaskSummaryResponse task) => new(
        task.TaskId.ToString(),
        task.JobId,
        FormatInternalRequestNumber(task),
        "internal",
        "task",
        task.Title,
        task.CurrentStatus,
        task.Priority,
        task.OwnerDepartmentName ?? task.AssignedDepartmentName,
        null,
        task.CreatedByDisplayName,
        task.AssignedUserDisplayName ?? task.OwnerDisplayName,
        task.DueDateUtc,
        task.JobCreatedAtUtc ?? task.CreatedAtUtc,
        $"/request-details?context=incoming&jobId={task.JobId}",
        null,
        null,
        task.CreatedAtUtc,
        null,
        task.CompletedAtUtc,
        task.UpdatedAtUtc,
        task.CreatedByRoleCode,
        null,
        false,
        null,
        task.Neighborhood,
        task.Street,
        task.StreetNo,
        0,
        null,
        task.HasPendingExtraTimeRequest,
        task.LastExtraTimeRequestDecision,
        null,
        null);

    private static IncomingRequestGridRow ToPendingInternalJobRow(JobSummaryResponse job)
    {
        var ownerDept = job.Departments?.FirstOrDefault(department => department.Role == "Owner");
        return new IncomingRequestGridRow(
            job.JobId.ToString(),
            job.JobId,
            FormatJobDisplayNumber(job),
            "internal",
            "job",
            job.Title,
            job.Status,
            job.Priority,
            job.OwnerDepartmentName,
            job.OwnerDepartmentId,
            job.CreatedByDisplayName,
            job.AssignedUserDisplayName,
            job.DueDateUtc,
            job.CreatedAtUtc,
            $"/request-details?context=incoming&jobId={job.JobId}",
            null,
            null,
            ownerDept?.DecidedAtUtc,
            ownerDept?.DecidedAtUtc,
            job.CompletedAtUtc,
            job.UpdatedAtUtc,
            job.CreatedByRoleCode,
            null,
            false,
            job.PlannedAtUtc,
            job.Neighborhood,
            job.Street,
            job.StreetNo,
            job.TaskCount,
            null,
            job.HasPendingExtraTimeRequest,
            job.LastExtraTimeRequestDecision,
            null,
            null);
    }

    private static IncomingRequestGridRow ToExternalRow(
        JobSummaryResponse job,
        Guid? activeDeptId,
        IReadOnlyDictionary<Guid, SocialMessageSummaryResponse> socialByJobId,
        IReadOnlyList<UserSummaryResponse> users)
    {
        var ownerDept = job.Departments?.FirstOrDefault(department => department.Role == "Owner");
        var activeTarget = activeDeptId is null
            ? null
            : job.Departments?.FirstOrDefault(department => department.Role == "Target" && department.DepartmentId == activeDeptId);
        var targetPending = activeTarget?.ApprovalStatus == "Pending";
        var targetApproved = activeTarget?.ApprovalStatus is "Approved" or "NotRequired";
        var isCitizen = IsCitizenRequest(job);
        Guid? assignTargetDepartmentId = activeTarget is not null
            && job.Status == "Active"
            && job.TaskCount == 0
            && (targetApproved || (isCitizen && targetPending))
            ? activeTarget.DepartmentId
            : null;
        Guid? pendingTargetApprovalDepartmentId = targetPending && activeTarget is not null && !isCitizen
            ? activeTarget.DepartmentId
            : null;
        var isTerminal = job.Status is "Completed" or "Cancelled" or "Rejected" or "RevisionRequested";
        var displayStatus = targetPending && !isTerminal ? "PendingExternalApproval" : job.Status;
        socialByJobId.TryGetValue(job.JobId, out var linkedSocial);
        var displayNumber = isCitizen
            ? FormatCitizenRequestNumber(linkedSocial, job)
            : FormatJobDisplayNumber(job);
        var sourceChannel = isCitizen ? ResolveSourceChannel(job, linkedSocial) : null;
        var forwardSourceUser = activeTarget?.RequestedByUserId is Guid requestedBy
            ? users.FirstOrDefault(user => user.UserId == requestedBy)
            : null;
        var forwardSourceDepartmentName = forwardSourceUser?.Departments?.FirstOrDefault(department => department.IsPrimary)?.Name
            ?? forwardSourceUser?.Departments?.FirstOrDefault()?.Name;
        var departmentName = job.SourceType == "EDevlet"
            ? FirstNonEmpty(job.CreatedByDepartmentName, forwardSourceDepartmentName, job.OwnerDepartmentName)
            : job.OwnerDepartmentName;
        Guid? departmentId = job.SourceType == "EDevlet"
            && !string.IsNullOrWhiteSpace(FirstNonEmpty(job.CreatedByDepartmentName, forwardSourceDepartmentName))
            && !string.Equals(
                FirstNonEmpty(job.CreatedByDepartmentName, forwardSourceDepartmentName)?.Trim(),
                job.OwnerDepartmentName?.Trim(),
                StringComparison.OrdinalIgnoreCase)
            ? null
            : job.OwnerDepartmentId;
        var targetApprovedAt = job.Departments?
            .Where(department => department.Role == "Target" && department.DecidedAtUtc is not null)
            .Select(department => department.DecidedAtUtc)
            .OrderBy(value => value)
            .FirstOrDefault() ?? activeTarget?.DecidedAtUtc;

        return new IncomingRequestGridRow(
            job.JobId.ToString(),
            job.JobId,
            displayNumber,
            "external",
            "job",
            job.Title,
            displayStatus,
            job.Priority,
            departmentName,
            departmentId,
            job.CreatedByDisplayName,
            job.AssignedUserDisplayName,
            job.DueDateUtc,
            job.CreatedAtUtc,
            $"/request-details?context=incoming&jobId={job.JobId}",
            assignTargetDepartmentId,
            pendingTargetApprovalDepartmentId,
            activeTarget?.DecidedAtUtc ?? ownerDept?.DecidedAtUtc,
            ownerDept?.DecidedAtUtc,
            job.CompletedAtUtc,
            job.UpdatedAtUtc,
            job.CreatedByRoleCode,
            sourceChannel,
            isCitizen,
            job.PlannedAtUtc,
            job.Neighborhood,
            job.Street,
            job.StreetNo,
            job.TaskCount,
            targetApprovedAt,
            job.HasPendingExtraTimeRequest,
            job.LastExtraTimeRequestDecision,
            activeTarget?.Notes?.Trim(),
            forwardSourceDepartmentName);
    }

    private static bool IsIncomingExternalForActiveDept(JobSummaryResponse job, Guid? activeDeptId)
    {
        if (job.Status == "PendingOwnerApproval") return false;
        var ownerApproved = job.Departments?.Any(department => department.Role == "Owner" && department.ApprovalStatus == "Approved") ?? false;
        var visible = ownerApproved || job.Status is "Active" or "PendingExternalApproval";
        if (!visible) return false;
        if (activeDeptId is null) return true;
        return job.Departments?.Any(department => department.Role == "Target" && department.DepartmentId == activeDeptId) ?? false;
    }

    private static bool MatchesStatus(IncomingRequestGridRow row, string filter)
    {
        if (filter == "all") return true;
        var overdue = IsOverdue(row);
        var closed = row.Status is "Completed" or "Cancelled" or "Rejected" or "RevisionRequested";
        var planned = row.StatusDomain == "job" && IsOpenPlanned(row);
        if (filter == "planned") return planned;
        if (planned && filter is not "overdue" and not "processing-received") return false;

        if (filter == "pending-approval")
        {
            var ownerApprovalPending = row.Status is "PendingOwnerApproval" or "PendingApproval";
            var citizenProcessingBeforeOwnerApproval = IsCitizenProcessingReceived(row) && row.OwnerApprovedAtUtc is null;
            return ownerApprovalPending
                || row.AssignTargetDepartmentId is not null
                || citizenProcessingBeforeOwnerApproval;
        }

        if (filter == "processing-received")
        {
            return IsCitizenProcessingReceived(row) || (planned && row.IsCitizenRequest);
        }

        if (filter == "approved")
        {
            return row.ApprovedAtUtc is not null
                && !closed
                && !IsInProgress(row)
                && !IsCitizenProcessingReceived(row)
                && row.AssignTargetDepartmentId is null
                && row.PendingTargetApprovalDepartmentId is null;
        }

        if (filter == "overdue") return !closed && overdue;
        if (overdue && !closed && filter != "in-progress") return false;
        if (filter == "completed") return row.Status == "Completed";
        if (filter == "cancelled") return row.Status is "Cancelled" or "Rejected" or "RevisionRequested";
        if (row.AssignTargetDepartmentId is not null) return false;
        if (filter == "in-progress") return IsInProgress(row) && !IsCitizenProcessingReceived(row);
        return false;
    }

    private static bool IsInProgress(IncomingRequestGridRow row)
    {
        var isActiveJob = row.StatusDomain == "job" && row.Status == "Active";
        var isInProgressTask = row.StatusDomain == "task"
            && row.Status is "Waiting" or "Assigned" or "InProgress" or "PendingCloseApproval";
        return (isActiveJob && row.TaskCount > 0) || isInProgressTask;
    }

    private static bool IsCitizenProcessingReceived(IncomingRequestGridRow row)
    {
        if (!row.IsCitizenRequest) return false;
        if (row.Status is "Completed" or "Cancelled" or "Rejected" or "RevisionRequested") return false;
        if (row.Status is "PendingExternalApproval" or "PendingOwnerApproval") return true;
        return row.Status == "Active" && row.TaskCount == 0;
    }

    private static bool IsOpenPlanned(IncomingRequestGridRow row)
    {
        if (row.PlannedAtUtc is null) return false;
        if (row.Status is "Completed" or "Cancelled" or "Rejected" or "RevisionRequested") return false;
        if (row.Status == "Active" && row.TaskCount > 0) return false;
        return true;
    }

    private static bool IsOverdue(IncomingRequestGridRow row)
    {
        if (row.DueDateUtc is null) return false;
        if (row.Status is "PendingOwnerApproval" or "PendingExternalApproval" or "PendingApproval")
        {
            return row.DueDateUtc.Value.ToOffset(TimeSpan.FromHours(3)).Date
                < DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(3)).Date;
        }

        return row.DueDateUtc.Value < DateTimeOffset.UtcNow;
    }

    private static bool IsCitizenRequest(JobSummaryResponse job) =>
        job.RequestType == "Citizen"
        || job.SourceType is "SocialMessage" or "CitizenRequest" or "EDevlet"
        || (job.CitizenRequestNumber is > 0);

    private static string FormatJobDisplayNumber(JobSummaryResponse job)
    {
        var year = job.JobNumberYear ?? DateTime.UtcNow.Year;
        return job.JobNumber is not null && job.JobNumberYear is not null
            ? $"T-{year}-{job.JobNumber}"
            : $"T-{year}-Onay Bekleyen";
    }

    private static string FormatInternalRequestNumber(TaskSummaryResponse task)
    {
        var year = task.JobNumberYear ?? DateTime.UtcNow.Year;
        return task.JobNumber is not null && task.JobNumberYear is not null
            ? $"T-{task.JobNumberYear}-{task.JobNumber}"
            : $"T-{year}-Onay Bekleyen";
    }

    private static string FormatCitizenRequestNumber(SocialMessageSummaryResponse? social, JobSummaryResponse job)
    {
        var number = social?.CitizenRequestNumber ?? job.CitizenRequestNumber;
        var year = social?.CitizenRequestNumberYear
            ?? job.CitizenRequestNumberYear
            ?? job.CreatedAtUtc.Year;
        return number is not null ? $"VT-{year}-{number}" : $"VT-{year}-Onay Bekleyen";
    }

    private static string? ResolveSourceChannel(JobSummaryResponse job, SocialMessageSummaryResponse? social)
    {
        if (!string.IsNullOrWhiteSpace(social?.Channel)) return social.Channel;
        return job.SourceType switch
        {
            "EDevlet" => "EDevlet",
            "MobileApp" => "MobileApp",
            "Phone" or "Call" => "Phone",
            "Email" => "Email",
            "WebForm" => "WebForm",
            "SocialMessage" => "Phone",
            _ => null,
        };
    }

    private static bool ChannelsMatch(string? rowChannel, string filter) =>
        string.Equals(rowChannel, filter, StringComparison.OrdinalIgnoreCase);

    private static string StatusLabel(IncomingRequestGridRow row)
    {
        if (row.StatusDomain == "job" && IsOpenPlanned(row)) return "Plana Alındı";
        if (row.StatusDomain == "task")
        {
            return row.Status switch
            {
                "Waiting" => "Onaylandı",
                "Assigned" or "InProgress" => "Yapılmakta",
                "Completed" or "PendingCloseApproval" => "Tamamlanan",
                "Cancelled" => "İptal",
                "Rejected" => "Reddedildi",
                _ => row.Status,
            };
        }

        if (row.Status == "Completed") return "Tamamlanan";
        if (row.Status == "Cancelled") return "İptal";
        if (row.Status == "Rejected") return "Reddedildi";
        if (row.Status == "RevisionRequested") return "İade Edildi";
        if (row.IsCitizenRequest && IsCitizenProcessingReceived(row)) return "İşleme Alındı";
        if (row.Status is "PendingOwnerApproval" or "PendingExternalApproval") return "Onay Bekleyen";
        if (row.Status == "Active") return "Yapılmakta";
        return row.Status;
    }

    private static string? FirstNonEmpty(params string?[] values) =>
        values.FirstOrDefault(value => !string.IsNullOrWhiteSpace(value))?.Trim();
}
