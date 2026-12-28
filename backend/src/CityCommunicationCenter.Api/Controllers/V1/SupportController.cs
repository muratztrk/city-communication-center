using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Application.Features.Support;

namespace CityCommunicationCenter.Api.Controllers.V1;

[Route("api/v1/support-requests")]
[TenantRequired]
public sealed class SupportController : ApiControllerBase
{
    private readonly IMediator _sender;

    public SupportController(IMediator sender)
    {
        _sender = sender;
    }

    [HttpPost("")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    public async Task<IActionResult> Submit(
        [FromBody] SubmitSupportRequestRequest request,
        CancellationToken cancellationToken)
    {
        var supportRequestId = await _sender.Send(
            new SubmitSupportRequestCommand(
                request.Subject,
                request.Message,
                request.PageContext,
                request.Priority,
                request.Files?.Select(file => new SubmitSupportRequestFile(file.FileName, file.ContentType, file.ContentBase64)).ToList()),
            cancellationToken);
        return StatusCode(StatusCodes.Status201Created, new { supportRequestId });
    }

    [HttpGet("")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<IEnumerable<SupportRequestResponse>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetSupportRequestsQuery(), cancellationToken);
        return await OkListOrGridAsync(response, cancellationToken, applyView: GridListPager.ApplySupportScope);
    }

    [HttpGet("mine")]
    [ProducesResponseType<IEnumerable<MySupportRequestResponse>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMine(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetMySupportRequestsQuery(), cancellationToken);
        return await OkListOrGridAsync(response, cancellationToken, applyView: GridListPager.ApplySupportScope);
    }

    [HttpPost("mine/{supportRequestId:guid}/confirm-resolved")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ConfirmResolved(Guid supportRequestId, CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(new ConfirmSupportRequestResolvedCommand(supportRequestId), cancellationToken);
        return ok ? NoContent() : NotFound();
    }
}

public sealed record SubmitSupportRequestFileRequest(string FileName, string ContentType, string ContentBase64);

public sealed record SubmitSupportRequestRequest(
    string Subject,
    string Message,
    string? PageContext,
    string? Priority,
    IReadOnlyList<SubmitSupportRequestFileRequest>? Files);
