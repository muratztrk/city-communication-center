using System.Globalization;

namespace CityCommunicationCenter.Application.Common;

/// <summary>Türkçe arama / eşleştirme yardımcıları (i/ı/İ, ş/ğ vb.).</summary>
public static class TurkishText
{
    private static readonly CultureInfo Tr = CultureInfo.GetCultureInfo("tr-TR");

    /// <summary>
    /// Not metninin ilk harfini Türkçe büyük harfe çevirir (#6a6f233d).
    /// Zaten büyükse veya boşsa aynen döner.
    /// </summary>
    public static string? EnsureLeadingCapital(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return value;
        }

        var trimmed = value.Trim();
        var first = trimmed[..1].ToUpper(Tr);
        return first + trimmed[1..];
    }

    /// <summary>
    /// Her kelimenin ilk harfi büyük, kalanı küçük. Türkçe i/ı dönüşümü uygulanır.
    /// </summary>
    public static string? ToTitleCase(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return string.IsNullOrWhiteSpace(value) ? value : null;
        }

        var chars = value.Trim().ToLower(Tr).ToCharArray();
        var startOfWord = true;
        for (var i = 0; i < chars.Length; i++)
        {
            if (char.IsLetter(chars[i]))
            {
                if (startOfWord)
                {
                    chars[i] = char.ToUpper(chars[i], Tr);
                    startOfWord = false;
                }

                continue;
            }

            startOfWord = char.IsWhiteSpace(chars[i]) || chars[i] is '-' or '\'' or '/' or '(';
        }

        return new string(chars);
    }

    public static string? FormatEDevletCitizenName(JobSourceType sourceType, string? name) =>
        sourceType == JobSourceType.EDevlet ? ToTitleCase(name) : name;

    public static bool ContainsIgnoreCase(string? haystack, string? needle)
    {
        if (string.IsNullOrWhiteSpace(needle))
        {
            return true;
        }

        if (string.IsNullOrWhiteSpace(haystack))
        {
            return false;
        }

        return Tr.CompareInfo.IndexOf(haystack, needle.Trim(), CompareOptions.IgnoreCase) >= 0;
    }

    /// <summary>Türkçe i/ı/İ duyarsız tam eşleşme (birim adı tekilleştirme).</summary>
    public static bool EqualsIgnoreCase(string? left, string? right)
    {
        if (string.IsNullOrWhiteSpace(left) || string.IsNullOrWhiteSpace(right))
        {
            return string.IsNullOrWhiteSpace(left) && string.IsNullOrWhiteSpace(right);
        }

        return Tr.CompareInfo.Compare(left.Trim(), right.Trim(), CompareOptions.IgnoreCase) == 0;
    }

    /// <summary>Türkçe diyakritikleri ASCII'ye katlayıp küçük harfe çevirir (arama eşlemesi).</summary>
    public static string Fold(string? value)
    {
        if (string.IsNullOrEmpty(value))
        {
            return string.Empty;
        }

        var mapped = new string(value.Select(MapTurkishCharacter).ToArray());
        return mapped.ToLowerInvariant();
    }

    public static bool ContainsFolded(string? haystack, string? needle)
    {
        if (string.IsNullOrWhiteSpace(needle))
        {
            return true;
        }

        if (string.IsNullOrWhiteSpace(haystack))
        {
            return false;
        }

        return Fold(haystack).Contains(Fold(needle), StringComparison.Ordinal);
    }

    public static bool TitleImpliesManager(string? title) =>
        ContainsIgnoreCase(title, "Müdür");

    private static char MapTurkishCharacter(char character) =>
        character switch
        {
            'ç' or 'Ç' => 'c',
            'ğ' or 'Ğ' => 'g',
            'ı' or 'İ' => 'i',
            'ö' or 'Ö' => 'o',
            'ş' or 'Ş' => 's',
            'ü' or 'Ü' => 'u',
            _ => character,
        };
}
