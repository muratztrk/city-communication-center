using WorkStatus = CityCommunicationCenter.Domain.Enums.TaskStatus;

namespace CityCommunicationCenter.Application.Features.Social;

public sealed record GetDemoMobileStatusesQuery(IReadOnlyList<DemoMobileReceipt> Receipts)
    : IQuery<IReadOnlyList<DemoMobileStatusResponse>>;

public sealed class GetDemoMobileStatusesQueryHandler(IApplicationDbContext db, ITenantContextAccessor context)
    : IQueryHandler<GetDemoMobileStatusesQuery, IReadOnlyList<DemoMobileStatusResponse>>
{
    public async ValueTask<IReadOnlyList<DemoMobileStatusResponse>> Handle(
        GetDemoMobileStatusesQuery request, CancellationToken cancellationToken)
    {
        var tenant = context.GetCurrent().RequireTenantId();
        var pairs = request.Receipts.Select(r => (r.MessageId, ExternalId: $"lumespec-demo:{r.RequestId:D}")).ToHashSet();
        var messageIds = pairs.Select(p => p.MessageId).ToArray();
        var externalIds = pairs.Select(p => p.ExternalId).ToArray();
        var rows = await db.SocialMessages.AsNoTracking()
            .Where(m => m.TenantId == tenant && m.Channel == SocialChannel.MobileApp
                && messageIds.Contains(m.SocialMessageId) && externalIds.Contains(m.ExternalMessageId)
                && (m.JobId == null || (m.Job != null && m.Job.TenantId == tenant
                    && m.Job.SourceType == JobSourceType.SocialMessage && m.Job.SourceRefId == m.SocialMessageId)))
            .Select(m => new
            {
                m.SocialMessageId, m.ExternalMessageId, m.CitizenRequestNumberYear, m.CitizenRequestNumber,
                Department = db.JobDepartments
                    .Where(d => d.TenantId == tenant && d.JobId == m.JobId && d.Role == JobDepartmentRole.Target
                        && d.Department.TenantId == tenant)
                    .OrderByDescending(d => d.RequestedAtUtc)
                    .Select(d => d.Department.Name).FirstOrDefault()
                    ?? db.Departments.Where(d => d.TenantId == tenant && d.DepartmentId == m.AssignedDepartmentId)
                        .Select(d => d.Name).FirstOrDefault(),
                JobState = m.Job == null ? null : (JobStatus?)m.Job.Status,
                Returned = m.Job != null && m.Job.ReturnedToOperatorAtUtc != null,
                Planned = m.Job != null && m.Job.PlannedAtUtc != null,
                InProgress = db.Tasks.Any(t => t.TenantId == tenant && t.JobId == m.JobId
                    && (t.CurrentStatus == WorkStatus.InProgress || t.CurrentStatus == WorkStatus.PendingCloseApproval)),
                Assigned = db.Tasks.Any(t => t.TenantId == tenant && t.JobId == m.JobId
                    && t.AssignedUserId != null && t.CurrentStatus == WorkStatus.Assigned),
                CompletedAt = m.Job == null ? null : m.Job.CompletedAtUtc,
                Note = m.Job != null && m.Job.Status == JobStatus.Completed
                    ? db.Tasks.Where(t => t.TenantId == tenant && t.JobId == m.JobId
                        && t.CurrentStatus == WorkStatus.Completed && t.CompletedAtUtc != null)
                        .OrderByDescending(t => t.CompletedAtUtc).ThenByDescending(t => t.TaskId)
                        .Select(t => t.Notes).FirstOrDefault()
                    : null
            }).ToListAsync(cancellationToken);

        // The two IN filters only narrow the query. Never authorize crossed pairs in a batch.
        return rows.Where(r => pairs.Contains((r.SocialMessageId, r.ExternalMessageId))).Select(r =>
        {
            var state = r.JobState switch
            {
                JobStatus.Completed => "completed",
                JobStatus.Cancelled => "cancelled",
                _ when r.Returned => "returned",
                JobStatus.Rejected => "rejected",
                _ when r.InProgress => "processing",
                _ when r.Assigned => "assigned",
                _ when r.Planned => "planned",
                JobStatus.Active => "processing",
                _ when r.Department != null => "routed",
                _ => "received"
            };
            var number = r.CitizenRequestNumberYear is int year && r.CitizenRequestNumber is int no
                ? $"VT-{year}-{no}" : null;
            return new DemoMobileStatusResponse(r.SocialMessageId, number, state, r.Department,
                state == "completed" ? r.Note?.Trim() : null, state == "completed" ? r.CompletedAt : null);
        }).ToArray();
    }
}
