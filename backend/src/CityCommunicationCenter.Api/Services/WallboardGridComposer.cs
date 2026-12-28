using CityCommunicationCenter.Application.Features.Jobs;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Application.Features.Tasks;
using CityCommunicationCenter.Shared.Contracts;
using Mediator;

namespace CityCommunicationCenter.Api.Services;

public sealed class WallboardGridComposer
{
    private static readonly HashSet<string> OpenTaskStatuses = new(StringComparer.OrdinalIgnoreCase)
    {
        "Waiting", "Assigned", "InProgress", "RevisionRequested",
    };

    private readonly IMediator _sender;

    public WallboardGridComposer(IMediator sender)
    {
        _sender = sender;
    }

    public async Task<IReadOnlyList<WallboardGridRow>> BuildAsync(CancellationToken cancellationToken)
    {
        var tasks = await _sender.Send(new GetTasksQuery("all"), cancellationToken);
        var jobs = await _sender.Send(new GetJobsQuery("active"), cancellationToken);
        var social = await _sender.Send(new GetSocialMessagesQuery(), cancellationToken);
        var jobsById = jobs.ToDictionary(job => job.JobId);
        var socialByJobId = social
            .Where(message => message.JobId is not null)
            .GroupBy(message => message.JobId!.Value)
            .ToDictionary(group => group.Key, group => group.First());

        return tasks
            .Where(task => task.JobSourceType != "Routine" && OpenTaskStatuses.Contains(task.CurrentStatus) && task.TaskNumber is not null)
            .Select(task =>
            {
                jobsById.TryGetValue(task.JobId, out var job);
                socialByJobId.TryGetValue(task.JobId, out var message);
                var source = IsCitizen(job?.SourceType)
                    ? "citizen"
                    : job?.RequestType == "ExternalUnit" ? "external" : "internal";
                return new WallboardGridRow(
                    $"task-{task.TaskId}",
                    task.Title,
                    source,
                    task.Priority,
                    task.DueDateUtc,
                    task.CreatedAtUtc,
                    FormatNumber(job?.JobNumber, job?.JobNumberYear),
                    FormatRequestNo(job),
                    FormatTaskNumber(task.TaskNumber, task.TaskNumberYear),
                    job?.OwnerDepartmentName,
                    job?.CreatedByDisplayName,
                    CitizenChannel(job, message),
                    task.AssignedUserDisplayName ?? task.OwnerDisplayName,
                    job?.CreatedByRoleCode == "Reporter");
            })
            .OrderByDescending(row => row.CreatedAtUtc ?? DateTimeOffset.MinValue)
            .ToList();
    }

    public static IReadOnlyList<WallboardGridRow> ApplyView(
        IReadOnlyList<WallboardGridRow> rows,
        GridListRequest request)
    {
        var view = request.View ?? "total";
        if (string.Equals(view, "internal", StringComparison.OrdinalIgnoreCase))
        {
            return rows.Where(row => row.Source == "internal").ToList();
        }

        if (string.Equals(view, "external", StringComparison.OrdinalIgnoreCase))
        {
            return rows.Where(row => row.Source is "external" or "citizen").ToList();
        }

        if (string.Equals(view, "overdue", StringComparison.OrdinalIgnoreCase) || request.OverdueOnly)
        {
            return rows.Where(row => row.DueDateUtc is not null && row.DueDateUtc < DateTimeOffset.UtcNow).ToList();
        }

        return rows;
    }

    public static IReadOnlyDictionary<string, int> ChipCounts(
        IReadOnlyList<WallboardGridRow> rows,
        GridListRequest request) =>
        new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
        {
            ["total"] = rows.Count,
            ["internal"] = rows.Count(row => row.Source == "internal"),
            ["external"] = rows.Count(row => row.Source is "external" or "citizen"),
            ["overdue"] = rows.Count(row => row.DueDateUtc is not null && row.DueDateUtc < DateTimeOffset.UtcNow),
        };

    public static string DisplayValue(WallboardGridRow row, string key) => key.ToLowerInvariant() switch
    {
        "title" => row.Title,
        "priority" => row.Priority ?? string.Empty,
        "taskowner" => row.TaskOwner ?? string.Empty,
        "requestno" => row.RequestNo ?? string.Empty,
        "tasknumber" => row.TaskNumber ?? string.Empty,
        _ => string.Empty,
    };

    private static bool IsCitizen(string? sourceType) =>
        sourceType is "SocialMessage" or "CitizenRequest" or "EDevlet";

    private static string? CitizenChannel(JobSummaryResponse? job, SocialMessageSummaryResponse? message)
    {
        if (job is null || !IsCitizen(job.SourceType)) return null;
        if (!string.IsNullOrWhiteSpace(message?.Channel)) return message.Channel;
        return job.SourceType == "EDevlet" ? "EDevlet" : null;
    }

    private static string? FormatNumber(int? number, int? year) =>
        number is null ? null : year is null ? number.ToString() : $"{year}/{number}";

    private static string? FormatTaskNumber(int? number, int? year) =>
        number is null ? null : $"G-{year ?? DateTime.UtcNow.Year}-{number}";

    private static string? FormatRequestNo(JobSummaryResponse? job)
    {
        if (job is null) return null;
        if (IsCitizen(job.SourceType) && job.CitizenRequestNumber is int citizenNumber)
        {
            return $"VT-{job.CitizenRequestNumberYear ?? DateTime.UtcNow.Year}-{citizenNumber}";
        }

        return job.JobNumber is int jobNumber
            ? $"T-{job.JobNumberYear ?? DateTime.UtcNow.Year}-{jobNumber}"
            : null;
    }
}
