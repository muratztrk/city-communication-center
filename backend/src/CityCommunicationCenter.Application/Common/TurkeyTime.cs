using System.Globalization;

namespace CityCommunicationCenter.Application.Common;

public static class TurkeyTime
{
    private static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul");

    /// <summary>e-Devlet SOAP tarihleri TİM ile aynı Türkiye duvar saatini taşır.</summary>
    public static string FormatSoap(DateTimeOffset value)
        => TimeZoneInfo.ConvertTime(value, Zone).ToString("yyyy-MM-ddTHH:mm:sszzz", CultureInfo.InvariantCulture);
}
