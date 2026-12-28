using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Application.Features.AuditLogs;
using CityCommunicationCenter.Application.Features.Tasks;
using CityCommunicationCenter.Domain.Entities;

namespace CityCommunicationCenter.Api.Controllers.V1;

[Route("api/v1/tasks")]
[TenantRequired]
public sealed class TasksController : ApiControllerBase
{
    private readonly IMediator _sender;

    public TasksController(IMediator sender) { _sender = sender; }

    [HttpGet("")]
    public async Task<IActionResult> GetAll([FromQuery] string? scope, CancellationToken cancellationToken)
    {
        var items = await _sender.Send(new GetTasksQuery(scope), cancellationToken);
        return await OkListOrGridAsync(
            items,
            cancellationToken,
            GridListPager.TaskDisplayValue,
            (list, request) => GridListPager.ApplyTaskView(list, request, CurrentContext),
            (list, request) => GridListPager.TaskChipCounts(list, request, CurrentContext));
    }

    [HttpGet("{taskId:guid}", Name = "GetTaskById")]
    public async Task<ActionResult<TaskDetailResponse>> GetById(Guid taskId, CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetTaskByIdQuery(taskId), cancellationToken);
        if (response is null) return NotFound();
        return Ok(response);
    }

    [HttpPost("routine")]
    public async Task<ActionResult<TaskSummaryResponse>> CreateRoutine([FromBody] CreateRoutineTaskRequest request, CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new CreateRoutineTaskCommand(
            CurrentContext.UserId,
            request.Title,
            request.Description,
            request.Priority,
            request.DueDateUtc,
            request.Notes,
            request.Neighborhood,
            request.Street,
            request.StreetNo,
            request.OpenAddress,
            request.Latitude,
            request.Longitude), cancellationToken);
        return CreatedAtRoute("GetTaskById", new { taskId = response.TaskId }, response);
    }

    [HttpPut("routine/{taskId:guid}")]
    public async Task<ActionResult<TaskSummaryResponse>> UpdateRoutine(Guid taskId, [FromBody] UpdateRoutineTaskRequest request, CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new UpdateRoutineTaskCommand(
            taskId,
            CurrentContext.UserId,
            request.Title,
            request.Description,
            request.Priority,
            request.DueDateUtc,
            request.Notes,
            request.Neighborhood,
            request.Street,
            request.StreetNo,
            request.OpenAddress,
            request.Latitude,
            request.Longitude), cancellationToken);
        return Ok(response);
    }

    [HttpPost("")]
    public async Task<ActionResult<TaskSummaryResponse>> Create([FromBody] CreateTaskRequest request, CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new CreateTaskCommand(
            CurrentContext.UserId,
            request.JobId,
            request.Title,
            request.Description,
            request.Priority,
            request.StartDateUtc,
            request.DueDateUtc,
            request.EstimatedHours,
            request.Notes,
            request.AssignedDepartmentId,
            request.AssignedUserId), cancellationToken);
        return CreatedAtRoute("GetTaskById", new { taskId = response.TaskId }, response);
    }

    [HttpPost("{taskId:guid}/assign")]
    public async Task<IActionResult> Assign(Guid taskId, [FromBody] AssignTaskRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new AssignTaskCommand(taskId, CurrentContext.UserId, request.DepartmentId, request.UserId), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/claim")]
    public async Task<IActionResult> Claim(Guid taskId, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new ClaimTaskFromPoolCommand(taskId, CurrentContext.UserId), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/complete")]
    public async Task<IActionResult> Complete(Guid taskId, [FromBody] CompleteTaskRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new CompleteTaskCommand(taskId, CurrentContext.UserId, request.ResultNote, request.ActualHours), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/approve-close")]
    public async Task<IActionResult> ApproveClose(Guid taskId, [FromBody] ApprovalActionRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new ApproveTaskCloseCommand(taskId, CurrentContext.UserId, request.Comment), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/reject-close")]
    public async Task<IActionResult> RejectClose(Guid taskId, [FromBody] ApprovalActionRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new RejectTaskCloseCommand(taskId, CurrentContext.UserId, request.Comment), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid taskId, [FromBody] CancelTaskRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new CancelTaskCommand(taskId, CurrentContext.UserId, request.Reason), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/change-status")]
    public async Task<IActionResult> ChangeStatus(Guid taskId, [FromBody] ChangeTaskStatusRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new ChangeTaskStatusCommand(taskId, CurrentContext.UserId, request.NewStatus, request.Reason), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/request-revision")]
    public async Task<IActionResult> RequestRevision(Guid taskId, [FromBody] RequestTaskRevisionRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new RequestTaskRevisionCommand(taskId, CurrentContext.UserId, request.Reason, request.ProposedDueDateUtc, request.TargetManagerUserId), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/approve-revision")]
    public async Task<IActionResult> ApproveRevision(Guid taskId, [FromBody] RequestTaskRevisionRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new ApproveTaskRevisionCommand(taskId, CurrentContext.UserId, request.Reason, request.ProposedDueDateUtc), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/reject-revision")]
    public async Task<IActionResult> RejectRevision(Guid taskId, [FromBody] ApprovalActionRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new RejectTaskRevisionCommand(taskId, CurrentContext.UserId, request.Comment), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/progress")]
    public async Task<IActionResult> UpdateProgress(Guid taskId, [FromBody] UpdateTaskProgressRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new UpdateTaskProgressCommand(taskId, CurrentContext.UserId, request.CompletionPercentage, request.ActualHours, request.Notes), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/due-date")]
    public async Task<IActionResult> UpdateDueDate(Guid taskId, [FromBody] UpdateTaskDueDateRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new UpdateTaskDueDateCommand(taskId, CurrentContext.UserId, request.DueDateUtc), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpPost("{taskId:guid}/completion-note")]
    public async Task<IActionResult> UpdateCompletionNote(Guid taskId, [FromBody] UpdateTaskCompletionNoteRequest request, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new UpdateTaskCompletionNoteCommand(taskId, CurrentContext.UserId, request.Note), cancellationToken);
        return ok ? NoContent() : NotFound();
    }

    [HttpGet("{taskId:guid}/audit-log")]
    public async Task<ActionResult<IEnumerable<EntityAuditLogEntryResponse>>> GetTaskAuditLog(Guid taskId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetEntityAuditLogQuery(RequiredTenantId, nameof(WorkTask), taskId), cancellationToken);
        return Ok(result);
    }
}
