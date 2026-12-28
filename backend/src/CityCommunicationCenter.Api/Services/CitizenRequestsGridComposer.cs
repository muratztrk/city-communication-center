using CityCommunicationCenter.Application.Features.EDevlet;
using CityCommunicationCenter.Application.Features.Jobs;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Shared.Contracts;
using Mediator;

namespace CityCommunicationCenter.Api.Services;

public sealed class CitizenRequestsGridComposer
{
    private readonly IMediator _sender;

    public CitizenRequestsGridComposer(IMediator sender)
    {
        _sender = sender;
    }

    public async Task<IReadOnlyList<CitizenRequestGridRow>> BuildAsync(CancellationToken cancellationToken)
    {
        var messages = await _sender.Send(new GetSocialMessagesQuery(), cancellationToken);
        var jobs = await _sender.Send(new GetJobsQuery("all"), cancellationToken);
        var basvurular = await _sender.Send(new GetEDevletBasvurularQuery(), cancellationToken);
        var jobsById = jobs.ToDictionary(job => job.JobId);
        var rows = messages.Select(message => ToRow(message, message.JobId is Guid jobId && jobsById.TryGetValue(jobId, out var job) ? job : null)).ToList();

        var linkedJobIds = messages.Where(message => message.JobId is not null).Select(message => message.JobId!.Value).ToHashSet();
        var basvuruByJobId = basvurular.Where(row => row.JobId is not null).GroupBy(row => row.JobId!.Value).ToDictionary(group => group.Key, group => group.First());

        foreach (var job in jobs.Where(job => job.SourceType == "EDevlet" && !linkedJobIds.Contains(job.JobId)))
        {
            basvuruByJobId.TryGetValue(job.JobId, out var basvuru);
            rows.Add(new CitizenRequestGridRow(
                $"edevlet-job-{job.JobId}",
                "EDevlet",
                job.CitizenPhone ?? string.Empty,
                job.CitizenName,
                job.CitizenPhone,
                job.Title,
                null,
                "Converted",
                job.OwnerDepartmentId,
                basvuru?.TargetDepartmentName ?? job.OwnerDepartmentName,
                job.JobId,
                job.CitizenRequestNumber ?? basvuru?.CitizenRequestNumber,
                job.CitizenRequestNumberYear ?? basvuru?.CitizenRequestNumberYear,
                job.CreatedAtUtc,
                job.UpdatedAtUtc,
                job.DueDateUtc,
                null,
                null,
                job.Neighborhood,
                job.Street,
                job.StreetNo,
                job.Priority,
                job.Status,
                job.CompletedAtUtc,
                job.UpdatedAtUtc,
                job.CreatedAtUtc,
                job.PlannedAtUtc,
                job.TaskCount,
                job.CitizenTerminalMessageReleasedAtUtc,
                job.CancelledByRoleCode,
                job.HadOverdueDueDate));
            linkedJobIds.Add(job.JobId);
        }

        foreach (var basvuru in basvurular.Where(row =>
                     row.Status is not ("Rejected" or "Cancelled")
                     && (row.JobId is null || !linkedJobIds.Contains(row.JobId.Value))))
        {
            jobsById.TryGetValue(basvuru.JobId ?? Guid.Empty, out var job);
            rows.Add(new CitizenRequestGridRow(
                $"edevlet-basvuru-{basvuru.BasvuruId}",
                "EDevlet",
                basvuru.CitizenPhone ?? string.Empty,
                $"{basvuru.CitizenFirstName} {basvuru.CitizenLastName}".Trim(),
                basvuru.CitizenPhone,
                basvuru.Description,
                null,
                basvuru.JobId is null ? "New" : "Converted",
                null,
                basvuru.TargetDepartmentName,
                basvuru.JobId,
                basvuru.CitizenRequestNumber,
                basvuru.CitizenRequestNumberYear,
                basvuru.CreatedAtUtc,
                null,
                job?.DueDateUtc ?? basvuru.DueDateUtc,
                null,
                null,
                basvuru.MahalleAdi ?? job?.Neighborhood,
                basvuru.SokakCaddeAdi ?? job?.Street,
                basvuru.DisKapiNo ?? job?.StreetNo,
                job?.Priority,
                job?.Status,
                job?.CompletedAtUtc,
                job?.UpdatedAtUtc,
                job?.CreatedAtUtc,
                job?.PlannedAtUtc,
                job?.TaskCount ?? 0,
                job?.CitizenTerminalMessageReleasedAtUtc,
                job?.CancelledByRoleCode,
                job?.HadOverdueDueDate ?? false));
        }

        return rows;
    }

    public static IReadOnlyList<CitizenRequestGridRow> ApplyView(
        IReadOnlyList<CitizenRequestGridRow> rows,
        GridListRequest request)
    {
        IEnumerable<CitizenRequestGridRow> result = rows;
        if (!string.IsNullOrWhiteSpace(request.Channel)
            && !string.Equals(request.Channel, "all", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(row => string.Equals(row.Channel, request.Channel, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(request.View) && !string.Equals(request.View, "all", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(row => MatchesStatus(row, request.View));
        }

        if (request.OverdueOnly)
        {
            result = result.Where(WasOverdueWhenClosed);
        }

        if (string.Equals(request.Kind, "managerApprovalPending", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(row =>
                row.JobStatus is "Completed" or "Cancelled"
                && row.CitizenTerminalMessageReleasedAtUtc is null
                && row.CancelledByRoleCode != "Operator");
        }

        return result.ToList();
    }

    public static IReadOnlyDictionary<string, int> ChipCounts(
        IReadOnlyList<CitizenRequestGridRow> rows,
        GridListRequest request)
    {
        var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
        {
            ["all"] = ApplyView(rows, request with { View = "all", OverdueOnly = false, Kind = null }).Count,
        };
        foreach (var view in new[] { "processing-received", "planned", "in-progress", "completed", "cancelled" })
        {
            counts[view] = GridListPager.ApplyCommonFilters(
                ApplyView(rows, request with { View = view, OverdueOnly = false }),
                request with { View = view, OverdueOnly = false },
                DisplayValue).Count;
        }

        return counts;
    }

    public static string DisplayValue(CitizenRequestGridRow row, string key)
    {
        if (string.Equals(key, "jobNumber", StringComparison.OrdinalIgnoreCase))
        {
            return FormatNumber(row);
        }

        if (string.Equals(key, "statusSortText", StringComparison.OrdinalIgnoreCase)
            || string.Equals(key, "status", StringComparison.OrdinalIgnoreCase))
        {
            return row.JobStatus ?? row.Status;
        }

        if (string.Equals(key, "labelSortText", StringComparison.OrdinalIgnoreCase))
        {
            return row.Category ?? string.Empty;
        }

        return Read(row, key);
    }

    private static CitizenRequestGridRow ToRow(SocialMessageSummaryResponse message, JobSummaryResponse? job) =>
        new(
            message.SocialMessageId.ToString(),
            message.Channel,
            message.CitizenHandle,
            message.CitizenName,
            message.CitizenPhone,
            message.Content,
            message.Category,
            message.Status,
            message.AssignedDepartmentId,
            message.AssignedDepartmentName,
            message.JobId,
            message.CitizenRequestNumber,
            message.CitizenRequestNumberYear,
            message.ReceivedAtUtc,
            message.UpdatedAtUtc,
            message.DueDateUtc ?? job?.DueDateUtc,
            message.Latitude,
            message.Longitude,
            job?.Neighborhood,
            job?.Street,
            job?.StreetNo,
            job?.Priority,
            job?.Status,
            job?.CompletedAtUtc,
            job?.UpdatedAtUtc,
            job?.CreatedAtUtc,
            job?.PlannedAtUtc,
            job?.TaskCount ?? 0,
            job?.CitizenTerminalMessageReleasedAtUtc,
            job?.CancelledByRoleCode,
            job?.HadOverdueDueDate ?? false);

    private static bool MatchesStatus(CitizenRequestGridRow row, string view)
    {
        if (string.Equals(view, "planned", StringComparison.OrdinalIgnoreCase))
        {
            return IsOpenPlanned(row);
        }

        if (string.Equals(view, "processing-received", StringComparison.OrdinalIgnoreCase))
        {
            if (row.JobId is null) return true;
            if (IsOpenPlanned(row)) return false;
            return IsProcessingReceived(row);
        }

        if (string.Equals(view, "in-progress", StringComparison.OrdinalIgnoreCase))
        {
            return row.JobStatus == "Active" && row.TaskCount > 0;
        }

        if (string.Equals(view, "completed", StringComparison.OrdinalIgnoreCase))
        {
            return row.JobStatus == "Completed";
        }

        if (string.Equals(view, "cancelled", StringComparison.OrdinalIgnoreCase))
        {
            return row.JobStatus is "Cancelled" or "Rejected" or "RevisionRequested";
        }

        return true;
    }

    private static bool IsOpenPlanned(CitizenRequestGridRow row)
    {
        if (row.PlannedAtUtc is null) return false;
        if (row.JobStatus is "Completed" or "Cancelled" or "Rejected" or "RevisionRequested") return false;
        if (row.JobStatus == "Active" && row.TaskCount > 0) return false;
        return true;
    }

    private static bool IsProcessingReceived(CitizenRequestGridRow row)
    {
        if (row.JobStatus is "Completed" or "Cancelled" or "Rejected" or "RevisionRequested") return false;
        if (row.JobStatus is "PendingExternalApproval" or "PendingOwnerApproval") return true;
        return row.JobStatus == "Active" && row.TaskCount == 0;
    }

    private static bool WasOverdueWhenClosed(CitizenRequestGridRow row)
    {
        if (row.DueDateUtc is null) return false;
        if (row.JobStatus == "Completed")
        {
            return row.DueDateUtc < (row.JobCompletedAtUtc ?? DateTimeOffset.UtcNow);
        }

        if (row.JobStatus is "Cancelled" or "Rejected")
        {
            return row.DueDateUtc < (row.JobUpdatedAtUtc ?? row.JobCompletedAtUtc ?? DateTimeOffset.UtcNow);
        }

        return false;
    }

    private static string FormatNumber(CitizenRequestGridRow row)
    {
        if (row.CitizenRequestNumber is int number)
        {
            return $"VT-{row.CitizenRequestNumberYear ?? row.ReceivedAtUtc.Year}-{number}";
        }

        return row.SocialMessageId;
    }

    private static string Read(CitizenRequestGridRow row, string key) => key.ToLowerInvariant() switch
    {
        "citizenname" => row.CitizenName ?? string.Empty,
        "citizenphone" => row.CitizenPhone ?? string.Empty,
        "receivedatutc" => row.ReceivedAtUtc.ToString("O"),
        "assigneddepartmentname" => row.AssignedDepartmentName ?? string.Empty,
        "channel" => row.Channel,
        _ => string.Empty,
    };
}
