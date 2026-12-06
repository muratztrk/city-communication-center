namespace CityCommunicationCenter.Shared.Contracts;

public sealed record EDevletBasvuruSummaryResponse(
    Guid BasvuruId,
    string TakipNo,
    string CitizenFirstName,
    string CitizenLastName,
    string BasvuruTipi,
    string Description,
    string? MahalleAdi,
    string? SokakCaddeAdi,
    string Status,
    DateTimeOffset CreatedAtUtc,
    Guid? JobId,
    string? JobDisplayNumber,
    DateTimeOffset? ReopenedAtUtc,
    IReadOnlyList<EDevletBasvuruNoteResponse> CitizenNotes,
    string Source = EDevletCitizenRequestSources.Request,
    string? CitizenPhone = null,
    int? CitizenRequestNumber = null,
    int? CitizenRequestNumberYear = null,
    string? DisKapiNo = null,
    string? Email = null,
    string? TargetDepartmentName = null,
    DateTimeOffset? DueDateUtc = null,
    bool IsCancellation = false,
    string? InformationNeighborhoods = null,
    /// <summary>Tümü gridindeki Durum: PendingApproval, ProcessingReceived, InProgress, Planned, Completed, Cancelled.</summary>
    string? DisplayStatus = null,
    /// <summary>Bağlı talebin durumu. Onay bekleyen başvuruda yoktur.</summary>
    string? JobStatus = null,
    DateTimeOffset? JobCompletedAtUtc = null,
    DateTimeOffset? JobUpdatedAtUtc = null,
    int OpenTaskCount = 0,
    DateTimeOffset? JobPlannedAtUtc = null);

public static class EDevletCitizenRequestSources
{
    public const string Request = "TalepOneri";
    public const string Information = "Bilgilendirme";
}

public sealed record EDevletChannelActiveResponse(bool Active);

public sealed record EDevletBasvuruDetailResponse(
    Guid BasvuruId,
    string TakipNo,
    string CitizenTcKimlikNo,
    string CitizenFirstName,
    string CitizenLastName,
    string BasvuruTipi,
    string Description,
    string? Email,
    IReadOnlyList<string> PhoneNumbers,
    string? IlceAdi,
    string? MahalleAdi,
    string? SokakCaddeAdi,
    string? DisKapiNo,
    string? IcKapiNo,
    string? OpenAddress,
    double? Latitude,
    double? Longitude,
    string? CevapSekli,
    string Status,
    DateTimeOffset CreatedAtUtc,
    Guid? JobId,
    IReadOnlyList<EDevletBasvuruAttachmentResponse> Attachments,
    IReadOnlyList<EDevletBasvuruNoteResponse> CitizenNotes,
    DateTimeOffset? ReopenedAtUtc);

public sealed record EDevletBasvuruNoteResponse(DateTimeOffset At, string Kind, string Text);

public sealed record EDevletBasvuruAttachmentResponse(
    Guid AttachmentId,
    string DosyaCesidi,
    string OriginalFileName,
    string ContentType,
    long SizeBytes);

public sealed record ConvertEDevletBasvuruToJobRequest(
    string Title,
    string Description,
    Guid OwnerDepartmentId,
    string Priority,
    IReadOnlyCollection<Guid>? TargetDepartmentIds,
    string? CitizenName,
    string? CitizenPhone,
    DateTimeOffset? DueDateUtc,
    string? Neighborhood,
    string? Street,
    string? OpenAddress);
