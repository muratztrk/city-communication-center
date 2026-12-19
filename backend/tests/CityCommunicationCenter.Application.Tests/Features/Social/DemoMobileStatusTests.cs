using CityCommunicationCenter.Application.Abstractions;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Domain.Entities;
using CityCommunicationCenter.Domain.Enums;
using CityCommunicationCenter.Infrastructure.Persistence;
using CityCommunicationCenter.Shared.Contracts;
using Microsoft.EntityFrameworkCore;
using WorkStatus = CityCommunicationCenter.Domain.Enums.TaskStatus;

namespace CityCommunicationCenter.Application.Tests.Features.Social;

public sealed class DemoMobileStatusTests
{
    private sealed class Tenant(Guid id) : ITenantContextAccessor
    {
        public TenantContext GetCurrent() => new(id, null, null, null, false, "demo", null);
    }

    private static CityCommunicationCenterDbContext CreateDb() => new(
        new DbContextOptionsBuilder<CityCommunicationCenterDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private static SocialMessage Message(Guid tenantId, DemoMobileReceipt receipt) => new()
    {
        TenantId = tenantId, SocialMessageId = receipt.MessageId, Channel = SocialChannel.MobileApp,
        ExternalMessageId = $"lumespec-demo:{receipt.RequestId:D}", CitizenRequestNumberYear = 2026,
        CitizenRequestNumber = 4
    };

    [Fact]
    public async Task RequiresExactPairAndMobileChannelWithinTenant()
    {
        await using var db = CreateDb();
        var id = Guid.NewGuid();
        var a = new DemoMobileReceipt(Guid.NewGuid(), Guid.NewGuid());
        var b = new DemoMobileReceipt(Guid.NewGuid(), Guid.NewGuid());
        var other = new DemoMobileReceipt(Guid.NewGuid(), Guid.NewGuid());
        var wrongChannel = new DemoMobileReceipt(Guid.NewGuid(), Guid.NewGuid());
        var nonMobile = Message(id, wrongChannel);
        nonMobile.Channel = SocialChannel.WhatsApp;
        db.SocialMessages.AddRange(Message(id, a), Message(id, b), Message(Guid.NewGuid(), other), nonMobile);
        await db.SaveChangesAsync();
        var handler = new GetDemoMobileStatusesQueryHandler(db, new Tenant(id));
        Assert.Empty(await handler.Handle(new([new(a.RequestId, b.MessageId), new(b.RequestId, a.MessageId),
            other, wrongChannel]), default));
        var row = Assert.Single(await handler.Handle(new([a]), default));
        Assert.Equal("received", row.Status);
        Assert.Null(row.Department);
        Assert.Null(row.CompletionNote);
    }

    [Fact]
    public async Task ShowsDestinationAndOnlyReleasesResultForCompletedJobAndTask()
    {
        await using var db = CreateDb();
        var id = Guid.NewGuid();
        var receipt = new DemoMobileReceipt(Guid.NewGuid(), Guid.NewGuid());
        var message = Message(id, receipt);
        var department = new Department { TenantId = id, DepartmentId = Guid.NewGuid(), Name = "Fen İşleri Müdürlüğü" };
        var job = new Job { TenantId = id, JobId = Guid.NewGuid(), SourceRefId = receipt.MessageId,
            SourceType = JobSourceType.SocialMessage, Status = JobStatus.PendingExternalApproval, ManagerNote = "iç not" };
        message.JobId = job.JobId;
        db.SocialMessages.Add(message);
        db.Jobs.Add(job);
        db.Departments.Add(department);
        db.JobDepartments.Add(new JobDepartment { JobDepartmentId = Guid.NewGuid(), JobId = job.JobId,
            DepartmentId = department.DepartmentId, Role = JobDepartmentRole.Target, TenantId = id });
        var handler = new GetDemoMobileStatusesQueryHandler(db, new Tenant(id));
        async Task<DemoMobileStatusResponse> Read()
        {
            await db.SaveChangesAsync();
            return Assert.Single(await handler.Handle(new([receipt]), default));
        }
        var routed = await Read();
        Assert.Equal("VT-2026-4", routed.RequestNumber);
        Assert.Equal("routed", routed.Status);
        Assert.Equal(department.Name, routed.Department);
        job.Status = JobStatus.Active;
        var task = new WorkTask { TenantId = id, TaskId = Guid.NewGuid(), JobId = job.JobId,
            AssignedUserId = Guid.NewGuid(), CurrentStatus = WorkStatus.Assigned, Notes = "erken" };
        db.Tasks.Add(task);
        var assigned = await Read();
        Assert.Equal("assigned", assigned.Status);
        Assert.Null(assigned.CompletionNote);
        task.CurrentStatus = WorkStatus.InProgress;
        Assert.Equal("processing", (await Read()).Status);
        task.CurrentStatus = WorkStatus.Completed;
        task.CompletedAtUtc = DateTimeOffset.UtcNow;
        task.Notes = "Onarıldı.";
        Assert.Null((await Read()).CompletionNote);
        job.Status = JobStatus.Completed;
        job.CompletedAtUtc = task.CompletedAtUtc;
        var done = await Read();
        Assert.Equal("completed", done.Status);
        Assert.Equal(task.Notes, done.CompletionNote);
        Assert.Equal(task.CompletedAtUtc, done.CompletedAtUtc);
        job.Status = JobStatus.Active;
        var reopened = await Read();
        Assert.Null(reopened.CompletionNote);
        Assert.Null(reopened.CompletedAtUtc);
        job.Status = JobStatus.Cancelled;
        Assert.Equal("cancelled", (await Read()).Status);
        Assert.Null((await Read()).CompletionNote);
    }
}
