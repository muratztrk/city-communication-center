using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Application;

namespace CityCommunicationCenter.Api.Controllers.V1;

[ApiController]
[Authorize(Policy = AuthorizationPolicies.TenantMember)]
public abstract class ApiControllerBase : ControllerBase
{
    private TenantContext? _currentContext;

    protected TenantContext CurrentContext => _currentContext ??= HttpContext.RequestServices
        .GetRequiredService<ITenantContextAccessor>()
        .GetCurrent();

    protected Guid RequiredTenantId => CurrentContext.TenantId
        ?? throw new InvalidOperationException("Tenant baglami bulunamadi.");

    protected GridListRequest ReadGridListRequest()
    {
        var query = Request.Query;
        int? page = int.TryParse(query["page"], out var parsedPage) ? parsedPage : null;
        int? pageSize = int.TryParse(query["pageSize"], out var parsedPageSize) ? parsedPageSize : null;
        var overdueOnly = string.Equals(query["overdueOnly"], "true", StringComparison.OrdinalIgnoreCase)
            || string.Equals(query["overdueOnly"], "1", StringComparison.OrdinalIgnoreCase);

        return new GridListRequest(
            page,
            pageSize,
            query["search"],
            query["sortKey"],
            query["sortDir"],
            query["filters"],
            query["view"],
            query["from"],
            query["to"],
            query["addressSearch"],
            query["flow"],
            query["gridMode"],
            overdueOnly,
            query["kind"],
            query["channel"],
            query["userId"],
            query["taskType"],
            string.Equals(query["excludeCitizen"], "true", StringComparison.OrdinalIgnoreCase)
                || string.Equals(query["excludeCitizen"], "1", StringComparison.OrdinalIgnoreCase));
    }

    protected async Task<IActionResult> OkListOrGridAsync<T>(
        IEnumerable<T> items,
        CancellationToken cancellationToken,
        Func<T, string, string>? displayValue = null,
        Func<IReadOnlyList<T>, GridListRequest, IReadOnlyList<T>>? applyView = null,
        Func<IReadOnlyList<T>, GridListRequest, IReadOnlyDictionary<string, int>>? chipCounts = null)
    {
        var list = items as IReadOnlyList<T> ?? items.ToList();
        var pager = HttpContext.RequestServices.GetRequiredService<GridListPager>();
        var result = await pager.PageIfExternalAsync(
            list,
            ReadGridListRequest(),
            cancellationToken,
            displayValue,
            applyView,
            chipCounts);
        return Ok(result);
    }
}
