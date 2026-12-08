using CityCommunicationCenter.Application.Common;

namespace CityCommunicationCenter.Application.Tests.Common;

public sealed class TurkeyTimeTests
{
    [Fact]
    public void FormatSoap_sends_turkey_wall_clock_as_utc_z()
    {
        var utc = new DateTimeOffset(2026, 12, 7, 7, 22, 46, TimeSpan.Zero);
        Assert.Equal("2026-12-07T10:22:46Z", TurkeyTime.FormatSoap(utc));
    }

    [Fact]
    public void FormatSoap_does_not_include_plus_three_offset()
    {
        var utc = new DateTimeOffset(2026, 12, 7, 7, 37, 11, TimeSpan.Zero);
        var soap = TurkeyTime.FormatSoap(utc);
        Assert.Equal("2026-12-07T10:37:11Z", soap);
        Assert.DoesNotContain("+03:00", soap);
    }
}
