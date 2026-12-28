using System.Globalization;
using System.Reflection;
using System.Text.Json;
using CityCommunicationCenter.Application;
using CityCommunicationCenter.Application.Abstractions;
using CityCommunicationCenter.Application.Abstractions.Identity;
using CityCommunicationCenter.Shared.Contracts;

namespace CityCommunicationCenter.Api.Services;

public sealed record GridListRequest(
    int? Page,
    int? PageSize,
    string? Search,
    string? SortKey,
    string? SortDir,
    string? Filters,
    string? View,
    string? From,
    string? To,
    string? AddressSearch,
    string? Flow,
    string? GridMode,
    bool OverdueOnly = false,
    string? Kind = null,
    string? Channel = null,
    string? UserId = null,
    string? TaskType = null,
    bool ExcludeCitizen = false);

public sealed class GridListPager
{
    private static readonly CultureInfo Turkish = CultureInfo.GetCultureInfo("tr-TR");
    private static readonly HashSet<string> ClosedJobStatuses = new(StringComparer.OrdinalIgnoreCase)
    {
        "Completed", "Cancelled", "Rejected", "RevisionRequested",
    };

    private readonly IRequestNetworkEvaluator _networkEvaluator;
    private readonly ITenantContextAccessor _tenantContextAccessor;

    public GridListPager(
        IRequestNetworkEvaluator networkEvaluator,
        ITenantContextAccessor tenantContextAccessor)
    {
        _networkEvaluator = networkEvaluator;
        _tenantContextAccessor = tenantContextAccessor;
    }

    public async Task<bool> ShouldPageAsync(GridListRequest request, CancellationToken cancellationToken)
    {
        if (request.PageSize is null or <= 0)
        {
            return false;
        }

        var tenantId = _tenantContextAccessor.GetCurrent().RequireTenantId();
        var network = await _networkEvaluator.EvaluateAsync(tenantId, cancellationToken);
        return !network.IsTrustedNetwork;
    }

    public async Task<object> PageIfExternalAsync<T>(
        IReadOnlyList<T> items,
        GridListRequest request,
        CancellationToken cancellationToken,
        Func<T, string, string>? displayValue = null,
        Func<IReadOnlyList<T>, GridListRequest, IReadOnlyList<T>>? applyView = null,
        Func<IReadOnlyList<T>, GridListRequest, IReadOnlyDictionary<string, int>>? chipCounts = null)
    {
        if (!await ShouldPageAsync(request, cancellationToken))
        {
            return items;
        }

        IReadOnlyList<T> scoped = items;
        if (applyView is not null)
        {
            scoped = applyView(scoped, request);
        }

        var filtered = ApplyCommonFilters(scoped, request, displayValue);
        filtered = ApplySort(filtered, request, displayValue);

        var pageSize = Math.Clamp(request.PageSize!.Value, 1, 100);
        var page = Math.Max(1, request.Page ?? 1);
        var totalCount = filtered.Count;
        var totalPages = Math.Max(1, (int)Math.Ceiling(totalCount / (double)pageSize));
        if (page > totalPages)
        {
            page = totalPages;
        }

        var pageItems = filtered
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        return new GridPageResponse<T>(
            pageItems,
            totalCount,
            page,
            pageSize,
            chipCounts?.Invoke(items, request));
    }

    public static IReadOnlyList<JobSummaryResponse> ApplyJobView(
        IReadOnlyList<JobSummaryResponse> jobs,
        GridListRequest request,
        bool isManager,
        bool isReporter)
    {
        IEnumerable<JobSummaryResponse> result = jobs;
        var mode = request.GridMode ?? string.Empty;
        if (string.Equals(mode, "myRequests", StringComparison.OrdinalIgnoreCase)
            || string.Equals(mode, "outgoing", StringComparison.OrdinalIgnoreCase))
        {
            if (!string.IsNullOrWhiteSpace(request.Flow) && !string.Equals(request.Flow, "all", StringComparison.OrdinalIgnoreCase))
            {
                result = result.Where(job => MatchesFlow(job.RequestType, request.Flow));
            }
        }

        if (string.Equals(mode, "myRequests", StringComparison.OrdinalIgnoreCase))
        {
            if (request.ExcludeCitizen)
            {
                result = result.Where(job => job.RequestType != "Citizen" && job.SourceType is not ("SocialMessage" or "CitizenRequest" or "EDevlet"));
            }

            result = FilterMyRequests(result, request.View, isReporter, isManager);
        }
        else if (string.Equals(mode, "outgoing", StringComparison.OrdinalIgnoreCase))
        {
            result = FilterOutgoing(result, request.View);
        }
        else if (string.Equals(mode, "external", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(job => job.RequestType == "ExternalUnit");
        }
        else if (string.Equals(mode, "assignedInternal", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(IsAssignedInternalJob);
            if (string.Equals(request.Kind, "wasOverdue", StringComparison.OrdinalIgnoreCase))
            {
                result = result.Where(WasJobOverdueWhenClosed);
            }
        }

        if (request.OverdueOnly)
        {
            result = result.Where(job => !IsClosed(job.Status) && IsOverdue(job));
        }

        return result.ToList();
    }

    public static IReadOnlyDictionary<string, int> JobChipCounts(
        IReadOnlyList<JobSummaryResponse> jobs,
        GridListRequest request,
        bool isManager,
        bool isReporter)
    {
        var mode = request.GridMode ?? string.Empty;
        var views = string.Equals(mode, "outgoing", StringComparison.OrdinalIgnoreCase)
            ? new[] { "pending", "approved", "in-progress", "overdue", "planned", "completed", "rejected", "all" }
            : new[] { "pending", "external-pending", "approved", "in-progress", "overdue", "planned", "completed", "rejected", "all" };

        var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        foreach (var view in views)
        {
            var viewRequest = request with { View = view, OverdueOnly = false };
            var scoped = ApplyJobView(jobs, viewRequest, isManager, isReporter);
            counts[view] = ApplyCommonFilters(scoped, viewRequest, JobDisplayValue).Count;
        }

        return counts;
    }

    public static IReadOnlyList<TaskSummaryResponse> ApplyTaskView(
        IReadOnlyList<TaskSummaryResponse> tasks,
        GridListRequest request,
        TenantContext context)
    {
        IEnumerable<TaskSummaryResponse> result = tasks;
        var mode = request.GridMode ?? string.Empty;
        var view = string.IsNullOrWhiteSpace(request.View) ? "pending" : request.View;

        if (string.Equals(mode, "staff", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(task => task.AssignedUserId is not null);
            if (!string.IsNullOrWhiteSpace(request.UserId) && !string.Equals(request.UserId, "all", StringComparison.OrdinalIgnoreCase)
                && Guid.TryParse(request.UserId, out var staffUserId))
            {
                result = result.Where(task => task.AssignedUserId == staffUserId);
            }

            if (string.Equals(view, "overdue", StringComparison.OrdinalIgnoreCase))
            {
                result = FilterMyTasks(result, "overdue");
            }
        }
        else if (string.Equals(mode, "department", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(task => task.AssignedDepartmentId is not null);
            result = FilterMyTasks(result, view);
            if (!string.IsNullOrWhiteSpace(request.Flow) && !string.Equals(request.Flow, "all", StringComparison.OrdinalIgnoreCase))
            {
                result = result.Where(task => MatchesFlow(task.JobRequestType, request.Flow));
            }
        }
        else if (string.Equals(mode, "myTasks", StringComparison.OrdinalIgnoreCase))
        {
            result = FilterMyTasks(result, view);
            if (!string.IsNullOrWhiteSpace(request.Flow) && !string.Equals(request.Flow, "all", StringComparison.OrdinalIgnoreCase))
            {
                result = result.Where(task => MatchesFlow(task.JobRequestType, request.Flow));
            }
        }

        if (string.Equals(request.TaskType, "routine", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(task => task.JobSourceType == "Routine");
        }
        else if (string.Equals(request.TaskType, "assigned", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(task => task.JobSourceType != "Routine");
        }

        if (request.OverdueOnly)
        {
            result = result.Where(IsOpenOverdueTask);
        }

        _ = context;
        return result.ToList();
    }

    public static IReadOnlyDictionary<string, int> TaskChipCounts(
        IReadOnlyList<TaskSummaryResponse> tasks,
        GridListRequest request,
        TenantContext context)
    {
        var views = new[] { "pending", "open", "overdue", "completed", "rejected", "all" };
        var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        foreach (var view in views)
        {
            var viewRequest = request with { View = view, OverdueOnly = false };
            var scoped = ApplyTaskView(tasks, viewRequest, context);
            counts[view] = ApplyCommonFilters(scoped, viewRequest, TaskDisplayValue).Count;
        }

        return counts;
    }

    public static string JobDisplayValue(JobSummaryResponse job, string key)
    {
        if (string.Equals(key, "status", StringComparison.OrdinalIgnoreCase))
        {
            if (IsOpenPlanned(job)) return "Plana Alındı";
            return JobStatusLabel(job.Status);
        }

        if (string.Equals(key, "priority", StringComparison.OrdinalIgnoreCase))
        {
            return PriorityLabel(job.Priority);
        }

        if (string.Equals(key, "jobNumber", StringComparison.OrdinalIgnoreCase))
        {
            return FormatJobNumber(job);
        }

        if (string.Equals(key, "destinationText", StringComparison.OrdinalIgnoreCase))
        {
            var targets = (job.Departments ?? []).Where(department => department.Role == "Target")
                .Select(department => department.DepartmentName)
                .Where(name => !string.IsNullOrWhiteSpace(name));
            var joined = string.Join(", ", targets);
            return string.IsNullOrWhiteSpace(joined) ? job.OwnerDepartmentName ?? string.Empty : joined;
        }

        if (string.Equals(key, "cancelReturnStatus", StringComparison.OrdinalIgnoreCase))
        {
            return "İptal";
        }

        if (string.Equals(key, "ownerDecidedAtUtc", StringComparison.OrdinalIgnoreCase))
        {
            var decided = (job.Departments ?? []).FirstOrDefault(department => department.Role == "Owner")?.DecidedAtUtc
                ?? job.UpdatedAtUtc;
            return decided?.ToString("O") ?? string.Empty;
        }

        if (string.Equals(key, "requestType", StringComparison.OrdinalIgnoreCase))
        {
            return job.RequestType switch
            {
                "InternalUnit" => "Birim İçi",
                "ExternalUnit" => "Birim Dışı",
                "Citizen" => "Vatandaş Talebi",
                _ => job.RequestType,
            };
        }

        return ReadString(job, key);
    }

    public static string TaskDisplayValue(TaskSummaryResponse task, string key)
    {
        if (string.Equals(key, "currentStatus", StringComparison.OrdinalIgnoreCase)
            || string.Equals(key, "status", StringComparison.OrdinalIgnoreCase))
        {
            return TaskStatusLabel(task.CurrentStatus);
        }

        if (string.Equals(key, "priority", StringComparison.OrdinalIgnoreCase))
        {
            return PriorityLabel(task.Priority);
        }

        return ReadString(task, key);
    }

    public static string UserDisplayValue(UserSummaryResponse user, string key)
    {
        if (string.Equals(key, "departmentId", StringComparison.OrdinalIgnoreCase))
        {
            return user.Departments?.FirstOrDefault(department => department.DepartmentId == user.DepartmentId)?.Name
                ?? user.Departments?.FirstOrDefault()?.Name
                ?? string.Empty;
        }

        if (string.Equals(key, "roleCode", StringComparison.OrdinalIgnoreCase))
        {
            return RoleLabel(user.RoleCode);
        }

        if (string.Equals(key, "isActive", StringComparison.OrdinalIgnoreCase))
        {
            return user.IsActive ? "Aktif" : "Pasif";
        }

        if (string.Equals(key, "userSource", StringComparison.OrdinalIgnoreCase))
        {
            return user.UserSource == "Ldap" ? "LDAP" : "Yerel";
        }

        if (string.Equals(key, "mobilePhone", StringComparison.OrdinalIgnoreCase))
        {
            return string.Join(' ', new[] { user.MobilePhone, user.Email }.Where(value => !string.IsNullOrWhiteSpace(value)));
        }

        return ReadString(user, key);
    }

    internal static IReadOnlyList<T> ApplyCommonFilters<T>(
        IReadOnlyList<T> items,
        GridListRequest request,
        Func<T, string, string>? displayValue)
    {
        IEnumerable<T> result = items;
        var filters = ParseFilters(request.Filters);

        if (!string.IsNullOrWhiteSpace(request.From) || !string.IsNullOrWhiteSpace(request.To))
        {
            var useDueDate = string.Equals(request.View, "overdue", StringComparison.OrdinalIgnoreCase);
            result = result.Where(item =>
            {
                var raw = ReadDate(item, useDueDate ? "DueDateUtc" : "CreatedAtUtc")
                    ?? ReadDate(item, "ReceivedAtUtc")
                    ?? ReadDate(item, "RequestDateUtc")
                    ?? ReadDate(item, "EventTimeUtc")
                    ?? ReadDate(item, "LastMessageAtUtc")
                    ?? ReadDate(item, "LastMessageAt")
                    ?? ReadDate(item, "SentAtUtc")
                    ?? ReadDate(item, "ReturnedToOperatorAtUtc")
                    ?? ReadDate(item, "LastReturnedToOperatorAtUtc")
                    ?? ReadDate(item, "ReturnDateUtc");
                if (raw is null)
                {
                    return false;
                }

                var day = raw.Value.ToOffset(TimeSpan.FromHours(3)).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
                if (!string.IsNullOrWhiteSpace(request.From) && string.CompareOrdinal(day, request.From[..Math.Min(10, request.From.Length)]) < 0)
                {
                    return false;
                }

                if (!string.IsNullOrWhiteSpace(request.To) && string.CompareOrdinal(day, request.To[..Math.Min(10, request.To.Length)]) > 0)
                {
                    return false;
                }

                return true;
            });
        }

        if (!string.IsNullOrWhiteSpace(request.AddressSearch))
        {
            var needle = request.AddressSearch.Trim().ToLocaleLower();
            result = result.Where(item =>
            {
                var haystack = string.Join(' ',
                    ReadString(item, "Neighborhood"),
                    ReadString(item, "Street"),
                    ReadString(item, "StreetNo"),
                    ReadString(item, "MahalleAdi"),
                    ReadString(item, "SokakCaddeAdi"),
                    ReadString(item, "DisKapiNo"));
                return haystack.ToLocaleLower().Contains(needle, StringComparison.Ordinal);
            });
        }

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var needle = request.Search.Trim().ToLocaleLower();
            result = result.Where(item => SearchableText(item, displayValue).Contains(needle, StringComparison.Ordinal));
        }

        foreach (var (key, value) in filters)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                continue;
            }

            var needle = value.Trim().ToLocaleLower();
            result = result.Where(item =>
            {
                var display = displayValue?.Invoke(item, key) ?? ReadString(item, key);
                return display.ToLocaleLower().Contains(needle, StringComparison.Ordinal);
            });
        }

        return result.ToList();
    }

    private static IReadOnlyList<T> ApplySort<T>(
        IReadOnlyList<T> items,
        GridListRequest request,
        Func<T, string, string>? displayValue)
    {
        if (string.IsNullOrWhiteSpace(request.SortKey))
        {
            return items
                .OrderByDescending(item =>
                    ReadDate(item, "CreatedAtUtc")
                    ?? ReadDate(item, "EventTimeUtc")
                    ?? ReadDate(item, "ReceivedAtUtc")
                    ?? ReadDate(item, "RequestDateUtc")
                    ?? ReadDate(item, "LastMessageAtUtc")
                    ?? ReadDate(item, "LastMessageAt")
                    ?? ReadDate(item, "SentAtUtc")
                    ?? ReadDate(item, "ReturnDateUtc")
                    ?? DateTimeOffset.MinValue)
                .ToList();
        }

        var descending = string.Equals(request.SortDir, "desc", StringComparison.OrdinalIgnoreCase);
        if (items.Count > 0 && ReadDate(items[0], request.SortKey) is not null)
        {
            var dated = descending
                ? items.OrderByDescending(item => ReadDate(item, request.SortKey) ?? DateTimeOffset.MinValue)
                : items.OrderBy(item => ReadDate(item, request.SortKey) ?? DateTimeOffset.MinValue);
            return dated.ToList();
        }

        var ordered = descending
            ? items.OrderByDescending(item => displayValue?.Invoke(item, request.SortKey) ?? ReadString(item, request.SortKey), StringComparer.Create(Turkish, ignoreCase: true))
            : items.OrderBy(item => displayValue?.Invoke(item, request.SortKey) ?? ReadString(item, request.SortKey), StringComparer.Create(Turkish, ignoreCase: true));
        return ordered.ToList();
    }

    public static IReadOnlyList<AuditLogResponse> ApplyAuditScope(
        IReadOnlyList<AuditLogResponse> logs,
        GridListRequest request)
    {
        var view = request.View ?? request.GridMode;
        if (string.Equals(view, "job", StringComparison.OrdinalIgnoreCase))
        {
            return logs.Where(log => log.EntityType == "Job").ToList();
        }

        if (string.Equals(view, "task", StringComparison.OrdinalIgnoreCase))
        {
            return logs.Where(log => log.EntityType is "WorkTask" or "Task").ToList();
        }

        if (string.Equals(view, "system", StringComparison.OrdinalIgnoreCase))
        {
            return logs.Where(log => log.EntityType is not ("Job" or "WorkTask" or "Task")).ToList();
        }

        return logs;
    }

    public static IReadOnlyList<EDevletBasvuruSummaryResponse> ApplyEDevletBasvuruScope(
        IReadOnlyList<EDevletBasvuruSummaryResponse> rows,
        GridListRequest request)
    {
        var view = request.View ?? "pending";
        if (string.Equals(view, "all", StringComparison.OrdinalIgnoreCase))
        {
            return rows;
        }

        if (string.Equals(view, "approved", StringComparison.OrdinalIgnoreCase))
        {
            return rows.Where(row => row.Status == "ConvertedToJob").ToList();
        }

        return rows.Where(row => row.Status == "PendingReview").ToList();
    }

    public static IReadOnlyList<EDevletDailyActivityPlanListItemResponse> ApplyEDevletPlanScope(
        IReadOnlyList<EDevletDailyActivityPlanListItemResponse> plans,
        GridListRequest request)
    {
        var view = request.View ?? "daily";
        if (string.Equals(view, "all", StringComparison.OrdinalIgnoreCase))
        {
            return plans;
        }

        var today = DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(3)).Date;
        return plans.Where(plan =>
        {
            var day = plan.CreatedAtUtc.ToOffset(TimeSpan.FromHours(3)).Date;
            var isToday = day == today;
            return string.Equals(view, "past", StringComparison.OrdinalIgnoreCase) ? !isToday : isToday;
        }).ToList();
    }

    public static IReadOnlyList<T> ApplySupportScope<T>(
        IReadOnlyList<T> items,
        GridListRequest request)
    {
        var view = request.View ?? "waiting";
        if (string.Equals(view, "all", StringComparison.OrdinalIgnoreCase))
        {
            return items;
        }

        return items.Where(item =>
        {
            var status = ReadString(item, "CentralStatus").Trim().ToLowerInvariant().Replace(' ', '_').Replace('-', '_');
            var resolved = status is "resolved" or "closed" or "cancelled";
            return string.Equals(view, "resolved", StringComparison.OrdinalIgnoreCase) ? resolved : !resolved;
        }).ToList();
    }

    public static IReadOnlyList<InternalConversationSummaryResponse> ApplyInternalConversationScope(
        IReadOnlyList<InternalConversationSummaryResponse> items,
        GridListRequest request)
    {
        if (string.Equals(request.View, "waiting", StringComparison.OrdinalIgnoreCase)
            && Guid.TryParse(request.UserId, out var currentUserId))
        {
            return items.Where(item => item.LastMessageSenderUserId is not null && item.LastMessageSenderUserId != currentUserId).ToList();
        }

        return items;
    }

    public static IReadOnlyDictionary<string, int> InternalConversationChipCounts(
        IReadOnlyList<InternalConversationSummaryResponse> items,
        GridListRequest request) =>
        new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
        {
            ["unread"] = items.Sum(item => item.UnreadCount),
        };

    public static IReadOnlyList<CitizenConversationSummaryDto> ApplyCitizenConversationScope(
        IReadOnlyList<CitizenConversationSummaryDto> items,
        GridListRequest request)
    {
        IEnumerable<CitizenConversationSummaryDto> result = items;
        var view = request.View ?? "all";
        if (string.Equals(view, "unread", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(IsWaitingForConversationResponse);
        }
        else if (string.Equals(view, "pendingApproval", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(item => item.HasPendingMessageApproval);
        }
        else if (string.Equals(view, "blocked", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(item => item.IsBlocked);
        }

        if (string.Equals(request.Kind, "intake", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(item => item.IntakeCount > 0);
        }
        else if (string.Equals(request.Kind, "in-progress", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(item => item.InProgressCount > 0);
        }
        else if (string.Equals(request.Kind, "completed", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(item => item.CompletedCount > 0);
        }
        else if (string.Equals(request.Kind, "cancelled", StringComparison.OrdinalIgnoreCase))
        {
            result = result.Where(item => item.CancelledCount > 0);
        }

        return result.ToList();
    }

    public static IReadOnlyDictionary<string, int> CitizenConversationChipCounts(
        IReadOnlyList<CitizenConversationSummaryDto> items,
        GridListRequest request) =>
        new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
        {
            ["all"] = items.Count,
            ["unread"] = items.Count(IsWaitingForConversationResponse),
            ["pendingApproval"] = items.Count(item => item.HasPendingMessageApproval),
            ["blocked"] = items.Count(item => item.IsBlocked),
            ["intake"] = items.Sum(item => item.IntakeCount),
            ["inProgress"] = items.Sum(item => item.InProgressCount),
            ["completed"] = items.Sum(item => item.CompletedCount),
            ["cancelled"] = items.Sum(item => item.CancelledCount),
            ["unreadMessages"] = items.Where(item => item.IsRelevantToCurrentUser).Sum(item => item.UnreadCount),
        };

    private static bool IsWaitingForConversationResponse(CitizenConversationSummaryDto conversation) =>
        conversation.OpenTicketCount > 0
        && conversation.LatestTicketStatus != "Closed"
        && conversation.WaitingReplyClearedAtUtc is null
        && conversation.LastMessageDirection == "Inbound";

    public static IReadOnlyList<NotificationResponse> ApplyNotificationScope(
        IReadOnlyList<NotificationResponse> items,
        GridListRequest request)
    {
        if (string.Equals(request.View, "unread", StringComparison.OrdinalIgnoreCase))
        {
            return items.Where(item => !item.IsRead).ToList();
        }

        return items;
    }

    public static IReadOnlyList<SmsOutboundLogItemResponse> ApplySmsScope(
        IReadOnlyList<SmsOutboundLogItemResponse> items,
        GridListRequest request)
    {
        if (!string.Equals(request.View, "internalSms", StringComparison.OrdinalIgnoreCase)
            && !string.Equals(request.GridMode, "internalSms", StringComparison.OrdinalIgnoreCase))
        {
            return items;
        }

        var kinds = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "AfterHoursManager", "AfterHoursStaff", "OverdueManager", "OverdueStaff",
        };
        return items.Where(item => kinds.Contains(item.Kind)).ToList();
    }

    private static Dictionary<string, string> ParseFilters(string? filters)
    {
        if (string.IsNullOrWhiteSpace(filters))
        {
            return new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        }

        try
        {
            return JsonSerializer.Deserialize<Dictionary<string, string>>(filters)
                ?? new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        }
        catch (JsonException)
        {
            return new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        }
    }

    private static string SearchableText<T>(T item, Func<T, string, string>? displayValue)
    {
        if (item is null)
        {
            return string.Empty;
        }

        var parts = item.GetType()
            .GetProperties(BindingFlags.Public | BindingFlags.Instance)
            .Where(property => property.GetIndexParameters().Length == 0)
            .Select(property => displayValue?.Invoke(item, property.Name) ?? FormatValue(property.GetValue(item)));
        return string.Join(' ', parts).ToLocaleLower();
    }

    private static string ReadString<T>(T item, string key)
    {
        if (item is null)
        {
            return string.Empty;
        }

        var property = item.GetType().GetProperty(key, BindingFlags.Public | BindingFlags.Instance | BindingFlags.IgnoreCase);
        return FormatValue(property?.GetValue(item));
    }

    private static DateTimeOffset? ReadDate<T>(T item, string key)
    {
        if (item is null)
        {
            return null;
        }

        var property = item.GetType().GetProperty(key, BindingFlags.Public | BindingFlags.Instance | BindingFlags.IgnoreCase);
        return property?.GetValue(item) switch
        {
            DateTimeOffset value => value,
            DateTime value => new DateTimeOffset(DateTime.SpecifyKind(value, DateTimeKind.Utc)),
            _ => null,
        };
    }

    private static string FormatValue(object? value) => value switch
    {
        null => string.Empty,
        DateTimeOffset date => date.ToOffset(TimeSpan.FromHours(3)).ToString("dd.MM.yyyy HH:mm", Turkish),
        DateTime date => date.ToString("dd.MM.yyyy HH:mm", Turkish),
        bool flag => flag ? "Aktif" : "Pasif",
        _ => Convert.ToString(value, Turkish) ?? string.Empty,
    };

    private static IEnumerable<JobSummaryResponse> FilterMyRequests(
        IEnumerable<JobSummaryResponse> jobs,
        string? view,
        bool isReporter,
        bool isManager)
    {
        view = string.IsNullOrWhiteSpace(view) ? (isManager ? "external-pending" : "pending") : view;
        if (view == "returned") view = "rejected";
        if (view == "all") return jobs;
        if (view == "planned") return jobs.Where(IsOpenPlanned);
        if (view == "overdue") return jobs.Where(job => !IsClosed(job.Status) && IsOverdue(job));
        if (view == "external-pending")
        {
            return jobs.Where(job =>
                job.RequestType == "ExternalUnit"
                && (job.Status == "PendingExternalApproval" || (job.Status == "Active" && job.TaskCount == 0))
                && !IsOpenPlanned(job)
                && !IsOverdue(job));
        }

        if (view == "pending")
        {
            return jobs.Where(job =>
                (job.Status is "Draft" or "PendingOwnerApproval" or "PendingExternalApproval"
                    || (isReporter && job.Status == "Active" && job.TaskCount == 0))
                && !IsOpenPlanned(job)
                && !IsOverdue(job));
        }

        if (view == "approved")
        {
            return jobs.Where(job => job.Status == "Active" && !IsOpenPlanned(job) && !IsOverdue(job));
        }

        if (view == "in-progress")
        {
            if (isManager || isReporter)
            {
                return jobs.Where(job => job.Status == "Active" && job.TaskCount > 0 && !IsOpenPlanned(job) && !IsOverdue(job));
            }

            return jobs.Where(job =>
                job.Status is "Draft" or "PendingOwnerApproval" or "PendingExternalApproval" or "Active"
                && !IsOpenPlanned(job)
                && !IsOverdue(job));
        }

        if (view == "completed")
        {
            return jobs.Where(job => job.Status == "Completed");
        }

        return jobs.Where(job => job.Status is "Rejected" or "Cancelled" or "RevisionRequested");
    }

    private static IEnumerable<JobSummaryResponse> FilterOutgoing(IEnumerable<JobSummaryResponse> jobs, string? view)
    {
        var outgoing = jobs.Where(job => !IsSameOwnerAndTarget(job));
        view = string.IsNullOrWhiteSpace(view) ? "pending" : view;
        if (view == "all") return outgoing;
        if (view == "planned") return outgoing.Where(IsOpenPlanned);
        if (view == "overdue") return outgoing.Where(job => !IsClosed(job.Status) && IsOverdue(job));
        if (view == "pending")
        {
            return outgoing.Where(job =>
                job.Status is "PendingOwnerApproval" or "PendingExternalApproval" && !IsOpenPlanned(job));
        }

        if (view == "approved")
        {
            return outgoing.Where(job =>
            {
                var matchesExternalPending = job.RequestType == "ExternalUnit"
                    && (job.Status == "PendingExternalApproval" || (job.Status == "Active" && job.TaskCount == 0))
                    && !IsOpenPlanned(job)
                    && !IsOverdue(job);
                var ownerApproved = (job.Departments?.Any(department => department.Role == "Owner" && department.DecidedAtUtc != null) ?? false)
                    && job.Status is not ("Completed" or "Cancelled" or "Rejected")
                    && !(job.Status == "Active" && job.TaskCount > 0)
                    && !IsOpenPlanned(job);
                return matchesExternalPending || ownerApproved;
            });
        }

        if (view == "in-progress")
        {
            return outgoing.Where(job => job.Status == "Active" && job.TaskCount > 0 && !IsOpenPlanned(job) && !IsOverdue(job));
        }

        if (view == "completed")
        {
            return outgoing.Where(job => job.Status == "Completed");
        }

        return outgoing.Where(job => job.Status is "Rejected" or "Cancelled");
    }

    private static IEnumerable<TaskSummaryResponse> FilterMyTasks(IEnumerable<TaskSummaryResponse> tasks, string view)
    {
        if (view == "all") return tasks;
        if (view == "completed") return tasks.Where(task => task.CurrentStatus == "Completed");
        if (view == "rejected") return tasks.Where(task => task.CurrentStatus is "Cancelled" or "Rejected");
        if (view == "overdue") return tasks.Where(IsOpenOverdueTask);
        if (view == "open") return tasks.Where(task => !IsClosedTask(task.CurrentStatus));
        return tasks.Where(task => !IsClosedTask(task.CurrentStatus) && !IsTaskOverdue(task));
    }

    private static bool MatchesFlow(string? requestType, string flow) =>
        flow.Equals("internal", StringComparison.OrdinalIgnoreCase) ? requestType == "InternalUnit"
        : flow.Equals("external", StringComparison.OrdinalIgnoreCase) ? requestType == "ExternalUnit"
        : requestType is "InternalUnit" or "ExternalUnit";

    private static bool IsSameOwnerAndTarget(JobSummaryResponse job)
    {
        if (job.RequestType == "InternalUnit") return true;
        var targets = (job.Departments ?? []).Where(department => department.Role == "Target").ToList();
        return targets.Count > 0 && targets.All(department => department.DepartmentId == job.OwnerDepartmentId);
    }

    private static bool IsOpenPlanned(JobSummaryResponse job)
    {
        if (job.PlannedAtUtc is null || IsClosed(job.Status)) return false;
        if (job.Status == "Active" && job.TaskCount > 0) return false;
        return true;
    }

    private static bool IsCitizenJob(JobSummaryResponse job) =>
        job.RequestType == "Citizen" || job.SourceType is "SocialMessage" or "CitizenRequest" or "EDevlet";

    private static bool IsAssignedInternalJob(JobSummaryResponse job)
    {
        if (IsCitizenJob(job) || job.SourceType == "Routine") return false;
        return !string.IsNullOrWhiteSpace(job.AssignedUserDisplayName)
            || job.TaskCount > 0
            || (job.Departments ?? []).Any(department => department.Role == "Target");
    }

    private static bool WasJobOverdueWhenClosed(JobSummaryResponse job)
    {
        if (job.DueDateUtc is null) return false;
        var due = job.DueDateUtc.Value;
        if (job.Status == "Completed")
        {
            var closed = job.CompletedAtUtc ?? DateTimeOffset.UtcNow;
            return due < closed;
        }

        if (job.Status is "Cancelled" or "Rejected")
        {
            var closed = job.UpdatedAtUtc ?? job.CompletedAtUtc ?? DateTimeOffset.UtcNow;
            return due < closed;
        }

        return !IsClosed(job.Status) && IsOverdue(job);
    }

    private static bool IsClosed(string status) => ClosedJobStatuses.Contains(status);

    private static bool IsClosedTask(string status) =>
        status is "Completed" or "Cancelled" or "Rejected" or "PendingCloseApproval";

    private static bool IsTaskOverdue(TaskSummaryResponse task) =>
        task.DueDateUtc is not null && task.DueDateUtc.Value < DateTimeOffset.UtcNow;

    private static bool IsOpenOverdueTask(TaskSummaryResponse task) =>
        !IsClosedTask(task.CurrentStatus) && IsTaskOverdue(task);

    private static bool IsOverdue(JobSummaryResponse job)
    {
        if (job.DueDateUtc is null) return false;
        if (job.Status is "PendingOwnerApproval" or "PendingExternalApproval" or "PendingApproval")
        {
            var dueDay = job.DueDateUtc.Value.ToOffset(TimeSpan.FromHours(3)).Date;
            var today = DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(3)).Date;
            return dueDay < today;
        }

        return job.DueDateUtc.Value < DateTimeOffset.UtcNow;
    }

    private static string FormatJobNumber(JobSummaryResponse job)
    {
        var year = job.JobNumberYear ?? DateTime.UtcNow.Year;
        return job.JobNumber is not null && job.JobNumberYear is not null
            ? $"T-{year}-{job.JobNumber}"
            : $"T-{year}-Onay Bekleyen";
    }

    private static string JobStatusLabel(string status) => status switch
    {
        "Draft" => "Taslak",
        "PendingOwnerApproval" or "PendingExternalApproval" => "Onay Bekleyen",
        "Active" => "Yapılmakta Olan",
        "Completed" => "Tamamlandı",
        "Rejected" => "Reddedildi",
        "Cancelled" => "İptal",
        "RevisionRequested" => "İade Edildi",
        _ => status,
    };

    private static string TaskStatusLabel(string status) => status switch
    {
        "Draft" => "Taslak",
        "PendingApproval" => "Onay Bekliyor",
        "Assigned" or "InProgress" => "Yapılmakta",
        "Completed" or "Closed" or "PendingCloseApproval" => "Tamamlanan",
        "Rejected" => "Reddedildi",
        "Waiting" => "Onaylandı",
        "Cancelled" => "İptal",
        "RevisionRequested" => "Revize İstendi",
        _ => status,
    };

    private static string PriorityLabel(string priority) => priority switch
    {
        "Low" => "Düşük",
        "Normal" => "Normal",
        "High" => "Yüksek",
        "Critical" => "Kritik",
        _ => priority,
    };

    private static string RoleLabel(string role) => role switch
    {
        "SystemAdmin" => "Sistem Yöneticisi",
        "Operator" => "Vatandaş Talep Operatörü",
        "Manager" => "Müdür",
        "Staff" => "Personel",
        "Reporter" => "Üst Düzey Yönetici",
        "CitizenRequestManager" => "Vatandaş Talep Yöneticisi",
        _ => role,
    };
}

internal static class GridListStringExtensions
{
    public static string ToLocaleLower(this string value) => value.ToLower(CultureInfo.GetCultureInfo("tr-TR"));
}
