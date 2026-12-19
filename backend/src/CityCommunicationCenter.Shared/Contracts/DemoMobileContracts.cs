namespace CityCommunicationCenter.Shared.Contracts;

public sealed record DemoMobileReceipt(Guid RequestId, Guid MessageId);

public sealed record DemoMobileStatusResponse(
    Guid MessageId,
    string? RequestNumber,
    string Status,
    string? Department,
    string? CompletionNote,
    DateTimeOffset? CompletedAtUtc);
