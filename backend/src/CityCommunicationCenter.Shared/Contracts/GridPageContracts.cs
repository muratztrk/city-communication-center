namespace CityCommunicationCenter.Shared.Contracts;

public sealed record GridPageResponse<T>(
    IReadOnlyList<T> Items,
    int TotalCount,
    int Page,
    int PageSize,
    IReadOnlyDictionary<string, int>? ChipCounts = null);
