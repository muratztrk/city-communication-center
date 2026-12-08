using System.Globalization;

namespace CityCommunicationCenter.Application.Common;

public static class TurkeyTime
{
    private static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul");

    /// <summary>
    /// e-Devlet SOAP xsd:dateTime. Kapı offset'i UTC sanıp gösterir; <c>+03:00</c> gönderince
    /// TİM'den 3 saat erken görünür. Türkiye duvar saati <c>Z</c> ile gider.
    /// </summary>
    public static string FormatSoap(DateTimeOffset value)
    {
        var local = TimeZoneInfo.ConvertTime(value, Zone);
        return local.ToString("yyyy-MM-dd'T'HH:mm:ss", CultureInfo.InvariantCulture) + "Z";
    }

    public static DateTimeOffset StartOfMinute(DateTimeOffset value)
    {
        var local = TimeZoneInfo.ConvertTime(value, Zone);
        return new DateTimeOffset(local.Year, local.Month, local.Day, local.Hour, local.Minute, 0, local.Offset);
    }
}
