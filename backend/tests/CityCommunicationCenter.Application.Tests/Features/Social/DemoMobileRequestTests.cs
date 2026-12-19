using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Domain.Entities;
using CityCommunicationCenter.Domain.Enums;

namespace CityCommunicationCenter.Application.Tests.Features.Social;

public sealed class DemoMobileRequestTests
{
    private static SocialMessage Routed() => new()
    {
        TenantId = Guid.NewGuid(), SocialMessageId = Guid.NewGuid(),
        Channel = SocialChannel.MobileApp, Status = SocialMessageStatus.Routed,
        UpdatedByUserId = Guid.NewGuid(), AssignedDepartmentId = Guid.NewGuid(),
        ExternalMessageId = "lumespec-demo:abcdef01-aaaa-4444-8888-0123456789ab",
        CitizenHandle = "Demo Vatandaş · LM-ABCDEF01",
        Content = "Talep Başlığı: Kaldırım\r\nAçıklama: A < B & C\r\nAdres Tarifi: Okul önü\r\nMobil referans: LM-ABCDEF01"
    };

    [Fact]
    public void PreservesSourceAndDestinationWithoutAddingAPhoneNumber()
    {
        var message = Routed();
        var owner = Guid.NewGuid();
        var command = DemoMobileRequest.FromRoutedMessage(message)!.ToJob(message, owner);
        Assert.Equal(message.SocialMessageId, command.MessageId);
        Assert.Equal(message.UpdatedByUserId, command.ActorUserId);
        Assert.Equal(owner, command.OwnerDepartmentId);
        Assert.Equal(message.AssignedDepartmentId, Assert.Single(command.TargetDepartmentIds!));
        Assert.Equal("ExternalUnit", command.RequestType);
        Assert.Equal("Kaldırım", command.Title);
        Assert.Equal("<p>A &lt; B &amp; C</p>", command.Description);
        Assert.Equal("Okul önü", command.OpenAddress);
        Assert.Equal(message.CitizenHandle, command.CitizenName);
        Assert.Null(command.CitizenPhone);
    }

    [Fact]
    public void SkipsLinkedUnroutedAndUnrelatedMessages()
    {
        Action<SocialMessage>[] changes = [
            m => m.JobId = Guid.NewGuid(), m => m.AssignedDepartmentId = null,
            m => m.Status = SocialMessageStatus.New, m => m.UpdatedByUserId = null,
            m => m.Channel = SocialChannel.WhatsApp, m => m.ExternalMessageId = "other",
            m => m.CitizenHandle = "other", m => m.Content = m.Content.Replace("ABCDEF01", "12345678"),
            m => m.Content += "\nextra", m => m.Content = m.Content.Replace("Okul önü", "")
        ];
        foreach (var change in changes)
        {
            var message = Routed();
            change(message);
            Assert.Null(DemoMobileRequest.FromRoutedMessage(message));
        }
    }
}
