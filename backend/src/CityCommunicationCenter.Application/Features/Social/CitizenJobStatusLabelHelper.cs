using CityCommunicationCenter.Domain.Entities;
using CityCommunicationCenter.Domain.Enums;

namespace CityCommunicationCenter.Application.Features.Social;

public static class CitizenJobStatusLabelHelper
{
    public static string GetDisplayStatus(Job job, int taskCount, DateTimeOffset utcNow)
    {
        if (job.PlannedAtUtc.HasValue
            && job.Status is not (JobStatus.Completed or JobStatus.Cancelled or JobStatus.Rejected or JobStatus.RevisionRequested)
            && !(job.Status == JobStatus.Active && taskCount > 0))
        {
            return "Plana Alındı";
        }

        return GetDisplayStatus(job.Status, job.DueDateUtc, taskCount, utcNow);
    }

    public static string GetDisplayStatus(JobStatus status, DateTimeOffset? dueDateUtc, int taskCount, DateTimeOffset utcNow)
    {
        if (status == JobStatus.Completed) return "Tamamlanmış";
        if (status == JobStatus.Cancelled) return "İptal";
        if (status == JobStatus.Rejected) return "Reddedildi";
        if (status == JobStatus.RevisionRequested) return "İade Edildi";
        if (dueDateUtc.HasValue && dueDateUtc.Value < utcNow) return "Geciken";
        if (status == JobStatus.Active && taskCount > 0) return "Yapılmakta";

        return "İşleme Alındı";
    }

    private static string CapitalizeWordsTr(string value)
    {
        var turkish = new System.Globalization.CultureInfo("tr-TR");
        var chars = value.ToCharArray();
        var startOfWord = true;
        for (var i = 0; i < chars.Length; i++)
        {
            if (char.IsWhiteSpace(chars[i]))
            {
                startOfWord = true;
                continue;
            }

            if (startOfWord && char.IsLetter(chars[i]))
            {
                chars[i] = char.ToUpper(chars[i], turkish);
            }

            startOfWord = false;
        }

        return new string(chars);
    }

    public static string BuildStatusMessage(SocialMessage message, Job job, int taskCount, DateTimeOffset utcNow)
    {
        return BuildStatusMessage(message, job, taskCount, utcNow, null);
    }

    public static string BuildStatusMessage(
        SocialMessage message,
        Job job,
        int taskCount,
        DateTimeOffset utcNow,
        string? template,
        string? targetDepartmentNames = null,
        string? terminalNote = null)
    {
        var requestNumber = ConversationEntrySenderLabelHelper.FormatCitizenRequestNumber(
            message.CitizenRequestNumber,
            message.CitizenRequestNumberYear,
            message.ReceivedAtUtc);
        var statusLabel = GetCitizenAutoReplyStatusLabel(job, taskCount, utcNow);
        // Vatandaşa giden mesajda talep başlığının her kelimesi büyük harfle başlar (#6ac27c9b).
        // e-Devlet: "e-Devlet" küçük e kalır; Talep/Öneri'de "e-Devlet talebiniz" yazılır.
        var title = ResolveCitizenSmsTitle(job);
        var targetDepartments = string.IsNullOrWhiteSpace(targetDepartmentNames)
            ? "İlgili birim"
            : targetDepartmentNames.Trim();
        var messageTemplate = EnsureQuotedCitizenStatuses(string.IsNullOrWhiteSpace(template)
            ? statusLabel == "İşleme Alındı"
                ? "{VatandaşTalepNo} no'lu {VatandaşTalepBaşlığı} talebinizin durumu \"{VatandaşTalepDurumu}\"."
                : "{VatandaşTalepNo} no'lu {VatandaşTalepBaşlığı} talebinizin durumu \"{VatandaşTalepDurumu}\". {GönderilenBirim}"
            : template);

        var content = messageTemplate
            .Replace("{VatandaşTalepNo}", requestNumber, StringComparison.Ordinal)
            .Replace("{Vatandaş Talep No}", requestNumber, StringComparison.Ordinal)
            .Replace("{VatandaşTalepBaşlığı}", title, StringComparison.Ordinal)
            .Replace("{Vatandaş Talep Başlığı}", title, StringComparison.Ordinal)
            .Replace("{VatandaşTalepDurumu}", statusLabel, StringComparison.Ordinal)
            .Replace("{Vatandaş Talep Durumu}", statusLabel, StringComparison.Ordinal);

        content = ReplaceTargetDepartmentToken(content, targetDepartments);
        // null = ertelenmiş yerleştirme: token kalsın, çağıran EnsureBlankLine + ApplyTerminalNote yapsın.
        // "" / whitespace = token'ı şimdi sil. Dolü not = şimdi yerleştir.
        if (terminalNote is not null)
        {
            content = ReplaceTerminalNoteToken(content, terminalNote);
            if (string.IsNullOrWhiteSpace(terminalNote))
            {
                content = content.TrimEnd('\r', '\n', ' ', '\t');
            }
        }

        if (job.SourceType == JobSourceType.EDevlet
            && job.Title?.Contains("Bilgilendirilme", StringComparison.OrdinalIgnoreCase) != true)
        {
            content = content.Replace("e-Devlet talebinizin", "e-Devlet talebiniz", StringComparison.Ordinal);
            content = content.Replace("E-Devlet talebinizin", "e-Devlet talebiniz", StringComparison.Ordinal);
        }

        return TrimOutboundMessageBody(content);
    }

    private static string ResolveCitizenSmsTitle(Job job)
    {
        if (string.IsNullOrWhiteSpace(job.Title))
        {
            return "talebiniz";
        }

        var raw = job.Title.Trim();
        if (job.SourceType != JobSourceType.EDevlet)
        {
            return CapitalizeWordsTr(raw);
        }

        if (raw.Contains("Bilgilendirilme", StringComparison.OrdinalIgnoreCase))
        {
            return PreserveEDevletPrefix(raw);
        }

        return "e-Devlet";
    }

    private static string PreserveEDevletPrefix(string value)
    {
        const string prefix = "e-Devlet";
        if (value.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
        {
            var rest = value[prefix.Length..];
            return prefix + (rest.Length == 0 ? string.Empty : CapitalizeWordsTr(rest));
        }

        return CapitalizeWordsTr(value).Replace("E-Devlet", prefix, StringComparison.Ordinal);
    }

    /// <summary>WA/SMS gövdesinde satır sonlarını korur; yalnız baş/son boşluk ve tab temizlenir (#3701).</summary>
    internal static string TrimOutboundMessageBody(string content) =>
        content.TrimStart().TrimEnd(' ', '\t');

    public static string ApplyTerminalNote(string content, string? note) =>
        TrimOutboundMessageBody(ReplaceTerminalNoteToken(content, note));

    public static bool ContainsTerminalNoteToken(string? template)
    {
        if (string.IsNullOrWhiteSpace(template))
        {
            return false;
        }

        return template.Contains("{Tamamlama Notu}", StringComparison.Ordinal)
            || template.Contains("{TamamlamaNotu}", StringComparison.Ordinal)
            || template.Contains("{İptal Notu}", StringComparison.Ordinal)
            || template.Contains("{İptalNotu}", StringComparison.Ordinal)
            || template.Contains("{Plan Notu}", StringComparison.Ordinal)
            || template.Contains("{PlanNotu}", StringComparison.Ordinal);
    }

    /// <summary>WA otomatik mesajlarda vatandaşa gösterilen durum etiketi (#2104).</summary>
    public static string GetCitizenAutoReplyStatusLabel(Job job, int taskCount, DateTimeOffset utcNow)
    {
        var display = GetDisplayStatus(job, taskCount, utcNow);
        return display switch
        {
            "Tamamlanmış" => "Tamamlandı",
            "İptal" => "İptal Edildi",
            _ => display,
        };
    }

    /// <summary>
    /// Eski kayıtlarda tırnaksız durumları ("durumu Tamamlandı.") tırnaklıya çevirir (#2104).
    /// </summary>
    public static string EnsureQuotedCitizenStatuses(string template)
    {
        if (string.IsNullOrWhiteSpace(template))
        {
            return template;
        }

        string[] statuses =
        [
            "İşleme Alındı",
            "Yapılmakta",
            "Geciken",
            "Son Tarihi Geçmiş",
            "Tamamlandı",
            "Tamamlanmış",
            "Plana Alındı",
            "İptal Edildi",
            "İptal",
        ];

        var result = template;
        foreach (var status in statuses)
        {
            // durumu Tamamlandı. → durumu "Tamamlandı".
            result = result.Replace(
                $"durumu {status}",
                $"durumu \"{status}\"",
                StringComparison.Ordinal);
            // Zaten tırnaklıysa çift tırnak oluşmasın.
            result = result.Replace(
                $"durumu \"\"{status}\"\"",
                $"durumu \"{status}\"",
                StringComparison.Ordinal);
        }

        result = result.Replace(
            "durumu {VatandaşTalepDurumu}",
            "durumu \"{VatandaşTalepDurumu}\"",
            StringComparison.Ordinal);
        result = result.Replace(
            "durumu \"\"{VatandaşTalepDurumu}\"\"",
            "durumu \"{VatandaşTalepDurumu}\"",
            StringComparison.Ordinal);

        return result;
    }

    private static string ReplaceTargetDepartmentToken(string template, string targetDepartments)
    {
        // Token sonrasına otomatik ayraç EKLENMEZ; şablon metni ne ise o korunur —
        // "…{GönderilenBirim}'ne iletilmiştir." bitişik kalmalıdır (card #1598 2. reopen).
        return template
            .Replace("{GönderilenBirim}", targetDepartments, StringComparison.Ordinal)
            .Replace("{Gönderilen Birim}", targetDepartments, StringComparison.Ordinal);
    }

    private static string ReplaceTerminalNoteToken(string template, string? note)
    {
        var value = string.IsNullOrWhiteSpace(note) ? string.Empty : note.Trim();
        return template
            .Replace("{Tamamlama Notu}", value, StringComparison.Ordinal)
            .Replace("{TamamlamaNotu}", value, StringComparison.Ordinal)
            .Replace("{İptal Notu}", value, StringComparison.Ordinal)
            .Replace("{İptalNotu}", value, StringComparison.Ordinal)
            .Replace("{Plan Notu}", value, StringComparison.Ordinal)
            .Replace("{PlanNotu}", value, StringComparison.Ordinal);
    }
}
