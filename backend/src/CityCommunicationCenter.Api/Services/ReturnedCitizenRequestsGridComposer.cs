using CityCommunicationCenter.Application.Features.Jobs;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Shared.Contracts;
using Mediator;

namespace CityCommunicationCenter.Api.Services;

public sealed class ReturnedCitizenRequestsGridComposer
{
    private readonly IMediator _sender;

    public ReturnedCitizenRequestsGridComposer(IMediator sender)
    {
        _sender = sender;
    }

    public async Task<IReadOnlyList<ReturnedCitizenRequestGridRow>> BuildAsync(
        string? view,
        CancellationToken cancellationToken)
    {
        IReadOnlyList<JobSummaryResponse> jobs;
        if (string.Equals(view, "all", StringComparison.OrdinalIgnoreCase))
        {
            var pending = await _sender.Send(new GetJobsQuery("returned-to-operator"), cancellationToken);
            var forwarded = await _sender.Send(new GetJobsQuery("returned-forwarded-by-operator"), cancellationToken);
            var cancelled = await _sender.Send(new GetJobsQuery("returned-cancelled"), cancellationToken);
            jobs = pending.Concat(forwarded).Concat(cancelled)
                .GroupBy(job => job.JobId)
                .Select(group => group.First())
                .ToList();
        }
        else if (string.Equals(view, "forwarded", StringComparison.OrdinalIgnoreCase))
        {
            jobs = await _sender.Send(new GetJobsQuery("returned-forwarded-by-operator"), cancellationToken);
        }
        else
        {
            jobs = await _sender.Send(new GetJobsQuery("returned-to-operator"), cancellationToken);
        }

        var social = await _sender.Send(new GetSocialMessagesQuery(), cancellationToken);
        var socialByJobId = social
            .Where(message => message.JobId is not null)
            .GroupBy(message => message.JobId!.Value)
            .ToDictionary(group => group.Key, group => group.First());

        return jobs.Select(job => ToRow(job, socialByJobId)).ToList();
    }

    public static string DisplayValue(ReturnedCitizenRequestGridRow row, string key) => key.ToLowerInvariant() switch
    {
        "displaynumber" => row.DisplayNumber,
        "citizenname" => row.CitizenName,
        "citizenphone" => row.CitizenPhone,
        "title" => row.Title,
        "returndateutc" => row.ReturnDateUtc?.ToString("O") ?? string.Empty,
        "destinationname" => row.DestinationName,
        "forwardeddepartmentname" => row.ForwardedDepartmentName,
        "forwardnote" => row.ForwardNote,
        "returnedreason" => row.ReturnedReason,
        _ => string.Empty,
    };

    private static ReturnedCitizenRequestGridRow ToRow(
        JobSummaryResponse job,
        IReadOnlyDictionary<Guid, SocialMessageSummaryResponse> socialByJobId)
    {
        socialByJobId.TryGetValue(job.JobId, out var linked);
        var latestTarget = (job.Departments ?? [])
            .Where(department => department.Role == "Target")
            .OrderByDescending(department => department.RequestedAtUtc ?? DateTimeOffset.MinValue)
            .FirstOrDefault();
        var citizenName = FirstNonEmpty(job.CitizenName, linked?.CitizenName, linked?.CitizenHandle) ?? "—";
        var citizenPhone = FirstNonEmpty(job.CitizenPhone, linked?.CitizenPhone, linked?.CitizenHandle) ?? "—";
        var number = job.CitizenRequestNumber is int seq
            ? $"VT-{job.CitizenRequestNumberYear ?? job.CreatedAtUtc.Year}-{seq}"
            : job.JobNumber is int jobNumber
                ? $"T-{job.JobNumberYear ?? job.CreatedAtUtc.Year}-{jobNumber}"
                : "—";

        return new ReturnedCitizenRequestGridRow(
            job.JobId,
            number,
            citizenName,
            citizenPhone,
            string.IsNullOrWhiteSpace(job.Title) ? "—" : job.Title.Trim(),
            job.ReturnedToOperatorAtUtc ?? job.LastReturnedToOperatorAtUtc,
            job.ReturnedFromDepartmentName?.Trim() ?? "—",
            latestTarget?.DepartmentName?.Trim() ?? "—",
            latestTarget?.Notes?.Trim() ?? "—",
            job.ReturnedToOperatorReason?.Trim() ?? "—",
            job.HasInterDepartmentForward,
            job.SourceType == "EDevlet" ? "EDevlet" : linked?.Channel,
            job.Neighborhood,
            job.Street,
            job.StreetNo,
            job.CreatedAtUtc);
    }

    private static string? FirstNonEmpty(params string?[] values) =>
        values.FirstOrDefault(value => !string.IsNullOrWhiteSpace(value))?.Trim();
}
