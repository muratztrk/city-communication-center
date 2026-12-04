using System.Text.Json;

namespace CityCommunicationCenter.Application.Common;

public static class EDevletPhoneList
{
    public sealed record Item(string Tur, string No);

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public static string? Serialize(IReadOnlyList<Item> items)
        => items.Count == 0 ? null : JsonSerializer.Serialize(items, JsonOptions);

    public static IReadOnlyList<Item> Deserialize(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return [];
        }

        try
        {
            using var document = JsonDocument.Parse(json);
            if (document.RootElement.ValueKind != JsonValueKind.Array)
            {
                return [];
            }

            var items = new List<Item>();
            foreach (var element in document.RootElement.EnumerateArray())
            {
                if (element.ValueKind == JsonValueKind.String)
                {
                    var number = element.GetString()?.Trim();
                    if (!string.IsNullOrWhiteSpace(number))
                    {
                        items.Add(new Item("CEP", number));
                    }

                    continue;
                }

                if (element.ValueKind != JsonValueKind.Object)
                {
                    continue;
                }

                var typedNumber = ReadString(element, "no")
                    ?? ReadString(element, "telefonNumarasi")
                    ?? ReadString(element, "telefonNo");
                if (string.IsNullOrWhiteSpace(typedNumber))
                {
                    continue;
                }

                var kind = CanonicalKind(ReadString(element, "tur") ?? ReadString(element, "telefonTipi"));
                items.Add(new Item(kind, typedNumber));
            }

            return items;
        }
        catch (JsonException)
        {
            return [];
        }
    }

    public static IReadOnlyList<string> Numbers(string? json)
        => Deserialize(json).Select(item => item.No).ToList();

    public static string? Primary(string? json)
    {
        var items = Deserialize(json);
        return items.FirstOrDefault(item => item.Tur == "CEP")?.No ?? items.FirstOrDefault()?.No;
    }

    public static string? First(string? json, string kind)
        => Deserialize(json).FirstOrDefault(item => item.Tur == kind)?.No;

    public static string CanonicalKind(string? value)
    {
        var key = (value ?? string.Empty).Trim().ToUpperInvariant()
            .Replace("İ", "I", StringComparison.Ordinal)
            .Replace(" ", string.Empty, StringComparison.Ordinal)
            .Replace("_", string.Empty, StringComparison.Ordinal);
        return key switch
        {
            "" or "CEP" or "CEPTEL" or "CEPTELEFON" or "CEPTELEFONU" => "CEP",
            "EV" or "EVTEL" or "EVTELEFON" or "EVTELEFONU" => "EV",
            "IS" or "ISTEL" or "ISTELEFON" or "ISTELEFONU" => "IS",
            "FAKS" or "FAX" or "FAKSNO" => "FAKS",
            _ => key,
        };
    }

    private static string? ReadString(JsonElement element, string name)
        => element.TryGetProperty(name, out var property) && property.ValueKind == JsonValueKind.String
            ? property.GetString()?.Trim()
            : null;
}
