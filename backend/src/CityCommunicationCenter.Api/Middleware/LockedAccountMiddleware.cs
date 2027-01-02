using System.Security.Claims;
using CityCommunicationCenter.Application.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace CityCommunicationCenter.Api.Middleware;

/// <summary>
/// Kilitli veya pasif hesabın mevcut bearer/cookie oturumunu keser (#4435).
/// </summary>
public sealed class LockedAccountMiddleware
{
    private readonly RequestDelegate _next;

    public LockedAccountMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, IApplicationDbContext dbContext)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var userIdValue = context.User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? context.User.FindFirstValue("sub");
            if (Guid.TryParse(userIdValue, out var userId))
            {
                var account = await dbContext.Users
                    .IgnoreQueryFilters()
                    .AsNoTracking()
                    .Where(user => user.UserId == userId)
                    .Select(user => new { user.IsActive, user.IsLocked })
                    .FirstOrDefaultAsync(context.RequestAborted);

                if (account is null || !account.IsActive || account.IsLocked)
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    return;
                }
            }
        }

        await _next(context);
    }
}
