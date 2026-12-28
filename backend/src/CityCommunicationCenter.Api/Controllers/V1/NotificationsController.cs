using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Application.Features.Notifications;

namespace CityCommunicationCenter.Api.Controllers.V1;

[Route("api/v1/notifications")]
[TenantRequired]
public sealed class NotificationsController : ApiControllerBase
{
    private readonly IMediator _sender;

    public NotificationsController(IMediator sender)
    {
        _sender = sender;
    }

    [HttpGet("")]
    [ProducesResponseType<IEnumerable<NotificationResponse>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetNotificationsQuery(), cancellationToken);
        return await OkListOrGridAsync(response, cancellationToken, applyView: GridListPager.ApplyNotificationScope);
    }

    [HttpPost("test")]
    [ProducesResponseType(StatusCodes.Status202Accepted)]
    public async Task<IActionResult> SendTest(
        [FromBody] TestNotificationRequest request,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(
            new SendTestNotificationCommand(CurrentContext.UserId, request.Channel, request.Recipient, request.Message),
            cancellationToken);
        return Accepted(response);
    }

    [HttpPut("preferences")]
    public IActionResult UpdatePreferences([FromBody] UpdateNotificationPreferencesRequest request)
    {
        return Ok(new
        {
            message = "Notification preferences update contract accepted.",
            request.EmailEnabled,
            request.SmsEnabled,
            request.InAppEnabled
        });
    }

    [HttpPost("push/subscribe")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> SubscribePush(
        [FromBody] PushSubscriptionRequest request,
        CancellationToken cancellationToken)
    {
        var subscriptionId = await _sender.Send(
            new SubscribePushCommand(CurrentContext.UserId, request.Endpoint, request.P256dhKey, request.AuthKey, request.UserAgent),
            cancellationToken);
        return Ok(new { subscriptionId });
    }

    [HttpPost("push/unsubscribe")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> UnsubscribePush(
        [FromBody] PushUnsubscribeRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(new UnsubscribePushCommand(request.Endpoint), cancellationToken);
        return Ok();
    }

    [HttpPost("{notificationId:guid}/read")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> MarkRead(Guid notificationId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new MarkNotificationReadCommand(notificationId), cancellationToken);
        return result ? NoContent() : NotFound();
    }

        [HttpPost("read-all")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public async Task<IActionResult> MarkAllRead(CancellationToken cancellationToken)
        {
            await _sender.Send(new MarkAllNotificationsReadCommand(), cancellationToken);
            return NoContent();
        }

        [HttpPost("clear-all")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        public async Task<IActionResult> ClearAll(CancellationToken cancellationToken)
        {
            await _sender.Send(new DeleteAllNotificationsCommand(), cancellationToken);
            return NoContent();
        }

    [HttpGet("unread-count")]
    [ProducesResponseType<int>(StatusCodes.Status200OK)]
    public async Task<ActionResult<int>> GetUnreadCount(CancellationToken cancellationToken)
    {
        var count = await _sender.Send(
            new GetUnreadNotificationCountQuery(CurrentContext.UserId!.Value), cancellationToken);
        return Ok(count);
    }
}
