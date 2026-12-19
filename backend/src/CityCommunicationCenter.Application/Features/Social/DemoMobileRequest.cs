using System.Net;

namespace CityCommunicationCenter.Application.Features.Social;

public sealed record DemoMobileRequest(Guid OperatorId, Guid Destination, string Title, string Description, string Address)
{
    public static DemoMobileRequest? FromRoutedMessage(SocialMessage message)
    {
        if (message.Channel != SocialChannel.MobileApp || message.Status != SocialMessageStatus.Routed
            || message.JobId.HasValue || message.AssignedDepartmentId is not Guid destination
            || message.UpdatedByUserId is not Guid operatorId
            || !message.ExternalMessageId.StartsWith("lumespec-demo:", StringComparison.Ordinal)
            || !Guid.TryParseExact(message.ExternalMessageId["lumespec-demo:".Length..], "D", out var requestId))
            return null;

        var reference = "LM-" + requestId.ToString("N")[..8].ToUpperInvariant();
        var lines = message.Content.ReplaceLineEndings("\n").Split('\n');
        if (lines.Length != 4 || lines[3] != "Mobil referans: " + reference
            || message.CitizenHandle != "Demo Vatandaş · " + reference
            || Field(lines[0], "Talep Başlığı: ", 50) is not string title
            || Field(lines[1], "Açıklama: ", 400) is not string description
            || Field(lines[2], "Adres Tarifi: ", 400) is not string address)
            return null;

        return new(operatorId, destination, title, description, address);
    }

    public ConvertSocialMessageToJobCommand ToJob(SocialMessage message, Guid ownerDepartmentId) =>
        new(message.SocialMessageId, OperatorId, Title, $"<p>{WebUtility.HtmlEncode(Description)}</p>",
            ownerDepartmentId, "Normal", null,
            RequestType: nameof(JobRequestType.ExternalUnit), TargetDepartmentIds: [Destination],
            OpenAddress: Address, CitizenName: message.CitizenHandle);

    private static string? Field(string line, string prefix, int limit)
    {
        if (!line.StartsWith(prefix, StringComparison.Ordinal)) return null;
        var value = line[prefix.Length..].Trim();
        return value.Length > 0 && value.Length <= limit ? value : null;
    }
}
