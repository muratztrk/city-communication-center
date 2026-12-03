using CityCommunicationCenter.Domain.Entities;

namespace CityCommunicationCenter.Application.Abstractions;

public interface ICitizenJobStatusNotifier
{
    Task NotifyCreatedAsync(
        Guid tenantId,
        SocialMessage message,
        Job job,
        int taskCount,
        CancellationToken cancellationToken = default);

    Task NotifyStatusChangedAsync(
        Guid tenantId,
        Guid jobId,
        string previousDisplayStatus,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Durum mesajını isteği bekletmeden kuyruğa alır. Plana Al onayı bunu kullanır (#6ad9b572).
    /// </summary>
    Task QueueStatusChangedAsync(
        Guid tenantId,
        Guid jobId,
        string previousDisplayStatus,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Terminal (Tamamlanmış/İptal) vatandaş durum mesajını Manager/CRM onayıyla operatör
    /// WhatsApp ekranına Pending olarak serbest bırakır (card #2039). Zaten serbest bırakılmışsa no-op.
    /// Çağrı (Phone) ikinci aşamada gerçek SMS gönderir; başarısızsa <c>false</c> döner (#6a75eea2).
    /// </summary>
    Task<bool> ReleaseTerminalMessagesAsync(
        Guid tenantId,
        Guid jobId,
        Guid? routingDepartmentUserId = null,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// e-Devlet vatandaş SMS'i, çağrı (Phone) şablonlarıyla. <paramref name="terminal"/> false ise
    /// güncel İşleme Alındı / Yapılmakta / Plana Alındı mesajı; true ise tamamlanma veya iptal
    /// mesajı ve not. Aynı metin daha önce gittiyse tekrar gönderilmez ve true döner.
    /// </summary>
    Task<bool> SendEDevletCitizenSmsAsync(
        Guid tenantId,
        Guid jobId,
        bool terminal,
        string? terminalNote,
        CancellationToken cancellationToken = default);
}
