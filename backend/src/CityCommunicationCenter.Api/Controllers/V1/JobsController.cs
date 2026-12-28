using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Application.Features.AuditLogs;
using CityCommunicationCenter.Application.Features.Jobs;
using CityCommunicationCenter.Domain.Entities;

namespace CityCommunicationCenter.Api.Controllers.V1;

[Route("api/v1/jobs")]
[TenantRequired]
public sealed class JobsController : ApiControllerBase
{
    private readonly IMediator _sender;

    public JobsController(IMediator sender) { _sender = sender; }

    [HttpGet("")]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? scope,
        [FromQuery] Guid? departmentId,
        [FromQuery] string? requestType,
        CancellationToken cancellationToken)
    {
        var items = await _sender.Send(new GetJobsQuery(scope, departmentId, requestType), cancellationToken);
        var isManager = CurrentContext.RoleCode is "Manager" or "SystemAdmin";
        var isReporter = CurrentContext.RoleCode == "Reporter";
        return await OkListOrGridAsync(
            items,
            cancellationToken,
            GridListPager.JobDisplayValue,
            (list, request) => GridListPager.ApplyJobView(list, request, isManager, isReporter),
            (list, request) => GridListPager.JobChipCounts(list, request, isManager, isReporter));
    }

    [HttpGet("incoming-grid")]
    public async Task<IActionResult> GetIncomingGrid(CancellationToken cancellationToken)
    {
        var composer = HttpContext.RequestServices.GetRequiredService<IncomingRequestsGridComposer>();
        var rows = await composer.BuildAsync(CurrentContext, cancellationToken);
        return await OkListOrGridAsync(
            rows,
            cancellationToken,
            IncomingRequestsGridComposer.DisplayValue,
            IncomingRequestsGridComposer.ApplyView,
            IncomingRequestsGridComposer.ChipCounts);
    }

    [HttpGet("citizen-requests-grid")]
    public async Task<IActionResult> GetCitizenRequestsGrid(CancellationToken cancellationToken)
    {
        var composer = HttpContext.RequestServices.GetRequiredService<CitizenRequestsGridComposer>();
        var rows = await composer.BuildAsync(cancellationToken);
        return await OkListOrGridAsync(
            rows,
            cancellationToken,
            CitizenRequestsGridComposer.DisplayValue,
            CitizenRequestsGridComposer.ApplyView,
            CitizenRequestsGridComposer.ChipCounts);
    }

    [HttpGet("returned-grid")]
    public async Task<IActionResult> GetReturnedGrid(CancellationToken cancellationToken)
    {
        var composer = HttpContext.RequestServices.GetRequiredService<ReturnedCitizenRequestsGridComposer>();
        var view = ReadGridListRequest().View;
        var rows = await composer.BuildAsync(view, cancellationToken);
        return await OkListOrGridAsync(
            rows,
            cancellationToken,
            ReturnedCitizenRequestsGridComposer.DisplayValue);
    }

    [HttpGet("wallboard-grid")]
    public async Task<IActionResult> GetWallboardGrid(CancellationToken cancellationToken)
    {
        var composer = HttpContext.RequestServices.GetRequiredService<WallboardGridComposer>();
        var rows = await composer.BuildAsync(cancellationToken);
        return await OkListOrGridAsync(
            rows,
            cancellationToken,
            WallboardGridComposer.DisplayValue,
            WallboardGridComposer.ApplyView,
            WallboardGridComposer.ChipCounts);
    }

    [HttpGet("{jobId:guid}", Name = "GetJobById")]
    public async Task<ActionResult<JobDetailResponse>> GetById(Guid jobId, CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetJobByIdQuery(jobId), cancellationToken);
        if (response is null) return NotFound();
        return Ok(response);
    }

    [HttpPost("")]
    public async Task<ActionResult<JobSummaryResponse>> Create([FromBody] CreateJobRequest request, CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new CreateJobCommand(
            CurrentContext.UserId,
            request.Title,
            request.Description,
            request.OwnerDepartmentId,
            request.OwnerUserIds,
            request.Priority,
            request.RequestType,
            request.IsProject,
            request.CitizenName,
            request.CitizenPhone,
            request.StartDateUtc,
            request.DueDateUtc,
            request.TargetDepartmentIds,
            request.SourceType,
            request.SourceRefId,
            request.Latitude,
            request.Longitude,
            request.Neighborhood,
            request.Street,
            request.StreetNo,
            request.OpenAddress,
            request.LocationMapsUrl), cancellationToken);
        return CreatedAtRoute("GetJobById", new { jobId = response.JobId }, response);
    }

    [HttpPost("{jobId:guid}/plan")]
    public async Task<IActionResult> Plan(Guid jobId, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new PlanJobCommand(jobId, CurrentContext.UserId), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid jobId, [FromBody] CancelJobRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new CancelJobCommand(jobId, CurrentContext.UserId, request.Reason), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/return")]
    public async Task<IActionResult> Return(Guid jobId, [FromBody] CancelJobRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new ReturnJobCommand(jobId, CurrentContext.UserId, request.Reason), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/owner-approval/approve")]
    public async Task<IActionResult> ApproveOwner(Guid jobId, [FromBody] JobApprovalDecisionRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new ApproveJobOwnerCommand(jobId, CurrentContext.UserId, request.Comment, request.ConfirmedIsProject), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/owner-approval/reject")]
    public async Task<IActionResult> RejectOwner(Guid jobId, [FromBody] RejectJobRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new RejectJobOwnerCommand(jobId, CurrentContext.UserId, request.Reason), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/target-approval/{departmentId:guid}/approve")]
    public async Task<IActionResult> ApproveTarget(Guid jobId, Guid departmentId, [FromBody] JobApprovalDecisionRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new ApproveJobTargetCommand(jobId, departmentId, CurrentContext.UserId, request.Comment), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/target-approval/{departmentId:guid}/reject")]
    public async Task<IActionResult> RejectTarget(Guid jobId, Guid departmentId, [FromBody] RejectJobRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new RejectJobTargetCommand(jobId, departmentId, CurrentContext.UserId, request.Reason), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/forward-target")]
    public async Task<IActionResult> ForwardTarget(Guid jobId, [FromBody] ForwardJobTargetRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new ForwardJobTargetCommand(jobId, request.TargetDepartmentId, CurrentContext.UserId, request.Note),
            cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/return-to-operator")]
    public async Task<IActionResult> ReturnToOperator(
        Guid jobId,
        [FromBody] ReturnCitizenRequestToOperatorRequest request,
        CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new ReturnCitizenRequestToOperatorCommand(jobId, CurrentContext.UserId, request.DepartmentId, request.Reason),
            cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/forward-returned")]
    public async Task<IActionResult> ForwardReturned(
        Guid jobId,
        [FromBody] ForwardReturnedCitizenRequestRequest request,
        CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new ForwardReturnedCitizenRequestCommand(jobId, request.TargetDepartmentId, CurrentContext.UserId, request.Note),
            cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/coordinating-departments")]
    public async Task<IActionResult> AddCoordinatingDepartments(
        Guid jobId,
        [FromBody] AddCoordinatingDepartmentsRequest request,
        CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new AddCoordinatingDepartmentsCommand(jobId, CurrentContext.UserId, request.DepartmentIds),
            cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/manager-note")]
    public async Task<IActionResult> SetManagerNote(
        Guid jobId,
        [FromBody] SetJobManagerNoteRequest request,
        CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new SetJobManagerNoteCommand(jobId, CurrentContext.UserId, request.Note),
            cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{jobId:guid}/fill-cbs-address-from-coordinates")]
    public async Task<IActionResult> FillCbsAddressFromCoordinates(
        Guid jobId,
        [FromQuery] string districtId,
        [FromQuery] string? streetNo,
        CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new FillJobCbsAddressFromCoordinatesCommand(jobId, CurrentContext.UserId, districtId ?? string.Empty, streetNo),
            cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPut("{jobId:guid}")]
    public async Task<IActionResult> Update(Guid jobId, [FromBody] UpdateJobRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new UpdateJobCommand(jobId, CurrentContext.UserId, request.Title, request.Description, request.Priority, request.StartDateUtc, request.DueDateUtc, request.Latitude, request.Longitude, request.IsProject, request.Neighborhood, request.Street, request.StreetNo, request.OpenAddress, request.TargetDepartmentIds, request.CitizenName, request.CitizenPhone, request.LocationMapsUrl), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpDelete("{jobId:guid}")]
    public async Task<IActionResult> Delete(Guid jobId, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new DeleteJobCommand(jobId, CurrentContext.UserId), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpGet("{jobId:guid}/audit-log")]
    public async Task<ActionResult<IEnumerable<EntityAuditLogEntryResponse>>> GetJobAuditLog(Guid jobId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetEntityAuditLogQuery(RequiredTenantId, nameof(Job), jobId), cancellationToken);
        return Ok(result);
    }
}
