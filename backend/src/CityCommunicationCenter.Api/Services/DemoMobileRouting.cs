using CityCommunicationCenter.Application;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Domain.Enums;
using CityCommunicationCenter.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CityCommunicationCenter.Api.Services;

// Only the Lumespec gateway supplies this envelope. Ordinary mobile messages keep
// their existing routing semantics, including in a demo tenant.
internal static class DemoMobileRouting
{
    public static bool Enabled(IConfiguration configuration) =>
        configuration["LumespecSupport:EnvironmentName"] == "Demo"
        && !string.IsNullOrWhiteSpace(configuration["DemoBranding:MunicipalityName"]);

    public static async Task<bool> ConvertRoutedAsync(
        CityCommunicationCenterDbContext db, IMediator sender, Guid tenantId, Guid messageId,
        Guid? activeDepartmentId, CancellationToken cancellationToken)
    {
        var message = await db.SocialMessages.SingleAsync(
            m => m.TenantId == tenantId && m.SocialMessageId == messageId, cancellationToken);
        var mobile = DemoMobileRequest.FromRoutedMessage(message);
        if (mobile is null) return false;
        var actor = await db.Users.SingleAsync(u => u.TenantId == tenantId && u.UserId == mobile.OperatorId
            && u.IsActive && (u.RoleCode == RoleCode.Operator || u.RoleCode == RoleCode.SystemAdmin), cancellationToken);
        var job = await sender.Send(mobile.ToJob(message, activeDepartmentId ?? actor.DepartmentId), cancellationToken);
        if (job is null) throw new InvalidOperationException("Mobile demo request could not be linked.");
        return true;
    }
}

// Offline, single-record replay. Never registered in the web host.
internal sealed class DemoRepairContext : ITenantContextAccessor
{
    public TenantContext GetCurrent() => new(InitialData.TenantId, null, null, null, false, "DemoRepair", null);

    public static async Task RunAsync(IServiceProvider services, Guid requestId)
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<CityCommunicationCenterDbContext>();
        var sender = scope.ServiceProvider.GetRequiredService<IMediator>();
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        var externalId = $"lumespec-demo:{requestId:D}";
        var message = await db.SocialMessages.SingleAsync(m => m.TenantId == InitialData.TenantId
            && m.Channel == SocialChannel.MobileApp && m.ExternalMessageId == externalId);
        if (message.JobId.HasValue)
        {
            Console.WriteLine("Mobile demo request already linked.");
            return;
        }
        if (!await DemoMobileRouting.ConvertRoutedAsync(db, sender, message.TenantId, message.SocialMessageId, null, CancellationToken.None))
            throw new InvalidOperationException("No eligible routed demo request.");
        await tx.CommitAsync();
        Console.WriteLine($"Linked VT-{message.CitizenRequestNumberYear}-{message.CitizenRequestNumber}.");
    }
}
