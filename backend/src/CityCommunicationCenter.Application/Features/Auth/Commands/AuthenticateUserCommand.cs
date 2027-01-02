namespace CityCommunicationCenter.Application.Features.Auth;

public sealed record AuthenticateUserCommand(
    string Username,
    string Password,
    string TenantId,
    bool StartMobileSession = false) : ICommand<AuthenticatedTokenPayload?>;

public sealed class AuthenticateUserCommandValidator : AbstractValidator<AuthenticateUserCommand>
{
    public AuthenticateUserCommandValidator()
    {
        RuleFor(command => command.Username)
            .NotEmpty()
            .WithMessage("Kullanici adi zorunludur.");
        RuleFor(command => command.Password)
            .NotEmpty()
            .WithMessage("Sifre zorunludur.");
        RuleFor(command => command.TenantId)
            .NotEmpty()
            .Must(value => Guid.TryParse(value, out _))
            .WithMessage("Gecerli bir belediye secimi yapilmalidir.");
    }
}

public sealed class AuthenticateUserCommandHandler : ICommandHandler<AuthenticateUserCommand, AuthenticatedTokenPayload?>
{
    private readonly IUserAuthenticationService _userAuthenticationService;
    private readonly IApplicationDbContext _dbContext;

    public AuthenticateUserCommandHandler(
        IUserAuthenticationService userAuthenticationService,
        IApplicationDbContext dbContext)
    {
        _userAuthenticationService = userAuthenticationService;
        _dbContext = dbContext;
    }

    public async ValueTask<AuthenticatedTokenPayload?> Handle(AuthenticateUserCommand request, CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(request.TenantId, out var tenantId))
        {
            return null;
        }

        var user = await _userAuthenticationService.AuthenticateAsync(tenantId, request.Username.Trim(), request.Password, cancellationToken);
        if (user is null)
        {
            return null;
        }

        var entity = await _dbContext.Users
            .FirstOrDefaultAsync(u => u.UserId == user.UserId && u.TenantId == user.TenantId, cancellationToken);
        if (entity is null || entity.IsLocked)
        {
            return null;
        }

        // Yeni login önceki oturumu geçersiz kılar; uyarı eski oturumda (#6a6c805e).
        var activeSessionId = Guid.NewGuid();
        entity.ActiveSessionId = activeSessionId;
        if (request.StartMobileSession)
        {
            entity.MobileSessionId = Guid.NewGuid();
        }

        var loggedInAtUtc = DateTimeOffset.UtcNow;
        entity.LastSuccessfulLoginAtUtc = loggedInAtUtc;
        entity.FailedLoginCount = 0;
        entity.UpdatedAtUtc = loggedInAtUtc;
        var departmentName = await _dbContext.Departments
            .Where(department => department.DepartmentId == entity.DepartmentId && department.TenantId == entity.TenantId)
            .Select(department => department.Name)
            .FirstOrDefaultAsync(cancellationToken);
        _dbContext.AuditLogs.Add(new AuditLog
        {
            AuditLogId = Guid.NewGuid(),
            TenantId = entity.TenantId,
            EntityType = nameof(ApplicationUser),
            EntityId = entity.UserId.ToString(),
            Action = "Login",
            ActorUserId = entity.UserId,
            ActorDisplayName = entity.DisplayName,
            DepartmentName = departmentName,
            EventTimeUtc = loggedInAtUtc,
            Details = $"Username={entity.Username}",
        });
        await _dbContext.SaveChangesAsync(cancellationToken);

        return new AuthenticatedTokenPayload(
            user.UserId,
            user.TenantId,
            user.DepartmentId,
            user.Username,
            user.DisplayName,
            user.Email,
            user.RoleCode,
            user.AdditionalRoleCodes,
            user.TenantName,
            user.AuthenticationMode,
            activeSessionId,
            request.StartMobileSession ? entity.MobileSessionId : null);
    }
}
