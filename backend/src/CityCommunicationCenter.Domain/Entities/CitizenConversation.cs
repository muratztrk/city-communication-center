namespace CityCommunicationCenter.Domain.Entities;

public sealed class CitizenConversation : AuditableTenantEntity, IHasDatabaseIndexDefinitions
{
    public Guid CitizenConversationId { get; set; }

    /// <summary>Normalized WhatsApp phone number (E.164, e.g. 905301234567). Empty when Meta sent only a user id.</summary>
    public string CitizenPhone { get; set; } = string.Empty;

    /// <summary>WhatsApp profile.name. Ayrı tutulur; operatörün düzenlediği vatandaş adının üstüne yazılmaz.</summary>
    public string? WhatsAppProfileName { get; set; }

    /// <summary>WhatsApp profile.username.</summary>
    public string? WhatsAppUsername { get; set; }

    /// <summary>Meta BSUID (ör. TR.1564…). Telefon yokken cevap adresi budur; telefon alanına yazılmaz.</summary>
    public string? WhatsAppUserId { get; set; }

    public string? CitizenName { get; set; }

    public string? Label { get; set; }

    public string? Neighborhood { get; set; }

    public string? Street { get; set; }

    public string? StreetNo { get; set; }

    public string? OpenAddress { get; set; }

    public DateTimeOffset LastMessageAt { get; set; }

    public int UnreadCount { get; set; }

    /// <summary>Citizen sent STOP/DUR — do not send outbound messages</summary>
    public bool IsBlocked { get; set; }

    /// <summary>Last operator who blocked this number (#3560).</summary>
    public Guid? BlockedByUserId { get; set; }

    public string? BlockedByDisplayName { get; set; }

    public DateTimeOffset? BlockedAtUtc { get; set; }

    /// <summary>Operatörün Numarayı Engelle penceresine yazdığı sebep.</summary>
    public string? BlockedReason { get; set; }

    /// <summary>Last operator who unblocked this number (#3561).</summary>
    public Guid? UnblockedByUserId { get; set; }

    public string? UnblockedByDisplayName { get; set; }

    public DateTimeOffset? UnblockedAtUtc { get; set; }

    /// <summary>
    /// Operator manually cleared "waiting for reply" while last message is still inbound.
    /// Cleared again when a new inbound WhatsApp message arrives (card #6a6bab12).
    /// </summary>
    public DateTimeOffset? WaitingReplyClearedAtUtc { get; set; }

    /// <summary>
    /// Operator manually cleared "Mesaj Onayı Bekleyen" while pending outbound entries still exist.
    /// New pending entries after this timestamp re-appear in the filter (card #3446).
    /// </summary>
    public DateTimeOffset? PendingApprovalClearedAtUtc { get; set; }

    /// <summary>Operatör kilidi — yalnız kilitleyen yazıp talep açabilir (#4131).</summary>
    public Guid? OperatorLockedByUserId { get; set; }

    public string? OperatorLockedByDisplayName { get; set; }

    public DateTimeOffset? OperatorLockedAtUtc { get; set; }

    public Tenant Tenant { get; set; } = null!;

    public ICollection<SocialMessage> SocialMessages { get; set; } = [];

    public static IReadOnlyList<DatabaseIndexDefinition> GetDatabaseIndexDefinitions() =>
    [
        DatabaseIndexDefinition.Unique(
            [nameof(TenantId), nameof(CitizenPhone)],
            filter: "citizenphone <> ''",
            databaseName: "ix_citizenconversations_tenant_phone_unique"),
        DatabaseIndexDefinition.Unique(
            [nameof(TenantId), nameof(WhatsAppUserId)],
            filter: "whatsappuserid IS NOT NULL",
            databaseName: "ix_citizenconversations_tenant_whatsappuserid_unique"),
        DatabaseIndexDefinition.NonUnique(nameof(TenantId), nameof(LastMessageAt)),
    ];
}
