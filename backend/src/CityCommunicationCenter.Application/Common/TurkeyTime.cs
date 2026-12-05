using System.Globalization;

namespace CityCommunicationCenter.Application.Common;

public static class TurkeyTime
{
    private static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul");

    /// <summary>e-Devlet SOAP tarihleri TİM ile aynı Türkiye duvar saatini taşır.</summary>
    public static string FormatSoap(DateTimeOffset value)
        => TimeZoneInfo.ConvertTime(value, Zone).ToString("yyyy-MM-ddTHH:mm:sszzz", CultureInfo.InvariantCulture);

    public static DateTimeOffset StartOfMinute(DateTimeOffset value)
    {
        var local = TimeZoneInfo.ConvertTime(value, Zone);
        return new DateTimeOffset(local.Year, local.Month, local.Day, local.Hour, local.Minute, 0, local.Offset);
    }
}
