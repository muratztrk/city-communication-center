using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Application.Features.Reports;
using CityCommunicationCenter.Shared.Contracts;

namespace CityCommunicationCenter.Api.Controllers.V1;

[Route("api/v1/reports")]
[TenantRequired]
public sealed class ReportsController : ApiControllerBase
{
    private readonly IMediator _sender;

    public ReportsController(IMediator sender)
    {
        _sender = sender;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardResponse>> GetDashboard(
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetDashboardQuery(from, to), cancellationToken);
        return Ok(response);
    }

    [HttpGet("dashboard-chart")]
    public async Task<ActionResult<DashboardChartResponse>> GetDashboardChart(
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetDashboardChartQuery(from, to), cancellationToken);
        return Ok(response);
    }

    [HttpGet("dashboard-status-charts")]
    public async Task<ActionResult<DashboardStatusChartsResponse>> GetDashboardStatusCharts(
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        CancellationToken cancellationToken,
        [FromQuery] TaskDashboardFilter staffTaskType = TaskDashboardFilter.All,
        [FromQuery] TaskDashboardFilter departmentTaskType = TaskDashboardFilter.All,
        [FromQuery] TaskDashboardFilter myTaskType = TaskDashboardFilter.All,
        [FromQuery] RequestTagDashboardFilter requestTagStatus = RequestTagDashboardFilter.All,
        [FromQuery] bool overdueOnly = false,
        [FromQuery] bool reporterOverview = false)
    {
        var response = await _sender.Send(new GetDashboardStatusChartsQuery(
            from, to, staffTaskType, departmentTaskType, myTaskType, requestTagStatus, overdueOnly, reporterOverview), cancellationToken);
        return Ok(response);
    }

    [HttpGet("dashboard-chart-drilldown")]
    public async Task<IActionResult> GetDashboardChartDrilldown(
        [FromQuery] string chartKey,
        [FromQuery] string sliceKey,
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        [FromQuery] RequestTagDashboardFilter requestTagStatus = RequestTagDashboardFilter.All,
        [FromQuery] bool overdueOnly = false,
        [FromQuery] bool includeNonCitizenRequests = false,
        [FromQuery] bool reporterOverview = false,
        CancellationToken cancellationToken = default)
    {
        var response = await _sender.Send(
            new GetDashboardChartDrilldownQuery(
                chartKey ?? string.Empty,
                sliceKey ?? string.Empty,
                from,
                to,
                requestTagStatus,
                overdueOnly,
                includeNonCitizenRequests,
                reporterOverview),
            cancellationToken);
        var pager = HttpContext.RequestServices.GetRequiredService<GridListPager>();
        var gridRequest = ReadGridListRequest();
        if (await pager.ShouldPageAsync(gridRequest, cancellationToken))
        {
            var paged = await pager.PageIfExternalAsync(response.Rows, gridRequest, cancellationToken);
            if (paged is GridPageResponse<DashboardChartDrilldownRow> page)
            {
                return Ok(new { rows = page.Items, totalCount = page.TotalCount });
            }
        }

        return Ok(response);
    }

    [HttpGet("dashboard-edevlet-plans")]
    public async Task<IActionResult> GetDashboardEDevletPlans(
        [FromQuery] Guid departmentId,
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        CancellationToken cancellationToken = default)
    {
        var response = await _sender.Send(new GetDashboardEDevletPlansQuery(departmentId, from, to), cancellationToken);
        var pager = HttpContext.RequestServices.GetRequiredService<GridListPager>();
        var gridRequest = ReadGridListRequest();
        if (await pager.ShouldPageAsync(gridRequest, cancellationToken))
        {
            var paged = await pager.PageIfExternalAsync(response.Rows, gridRequest, cancellationToken);
            if (paged is GridPageResponse<DashboardEDevletPlanRow> page)
            {
                return Ok(response with { Rows = page.Items, TotalCount = page.TotalCount });
            }
        }

        return Ok(response);
    }

    [HttpGet("dashboard-citizen-map-pins")]
    public async Task<ActionResult<CitizenDashboardMapPinsResponse>> GetCitizenDashboardMapPins(
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetCitizenDashboardMapPinsQuery(from, to), cancellationToken);
        return Ok(response);
    }

    [HttpGet("dashboard-department-map-pins")]
    public async Task<ActionResult<CitizenDashboardMapPinsResponse>> GetDepartmentDashboardMapPins(
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetDepartmentDashboardMapPinsQuery(from, to), cancellationToken);
        return Ok(response);
    }

    [HttpGet("sla")]
    public async Task<ActionResult<SlaReportResponse>> GetSla(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetSlaReportQuery(), cancellationToken);
        return Ok(response);
    }

    [HttpGet("workload")]
    public async Task<ActionResult<IEnumerable<WorkloadReportItemResponse>>> GetWorkload(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetWorkloadReportQuery(), cancellationToken);
        return Ok(response);
    }

    [HttpGet("citizen-channels")]
    public async Task<ActionResult<DashboardChartResponse>> GetCitizenChannelChart(
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        CancellationToken cancellationToken,
        [FromQuery] bool overdueOnly = false,
        [FromQuery] bool reporterOverview = false)
    {
        var response = await _sender.Send(new GetCitizenChannelChartQuery(from, to, overdueOnly, reporterOverview), cancellationToken);
        return Ok(response);
    }

    [HttpGet("social-trends")]
    public async Task<ActionResult<IEnumerable<SocialTrendReportItemResponse>>> GetSocialTrends(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetSocialTrendReportQuery(), cancellationToken);
        return Ok(response);
    }

    [HttpGet("executive")]
    [Authorize(Roles = "SystemAdmin,Manager")]
    public async Task<ActionResult<ExecutiveReportResponse>> GetExecutiveReport(
        [FromQuery] string period = "monthly",
        [FromQuery] DateTimeOffset? fromUtc = null,
        [FromQuery] DateTimeOffset? toUtc = null,
        CancellationToken cancellationToken = default)
    {
        var response = await _sender.Send(new GetExecutiveReportQuery(period, fromUtc, toUtc), cancellationToken);
        return Ok(response);
    }
}
