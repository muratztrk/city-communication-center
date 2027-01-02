using System.Security.Claims;
using System.Threading.RateLimiting;
using System.Globalization;
using System.Net;
using CityCommunicationCenter.Application;
using CityCommunicationCenter.Application.Abstractions;
using CityCommunicationCenter.Api.BelediyeSoap;
using CityCommunicationCenter.Api.Hubs;
using Microsoft.AspNetCore.SignalR;
using CityCommunicationCenter.Api.Security;
using CityCommunicationCenter.Api.Services;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using CityCommunicationCenter.Api.Middleware;
using CityCommunicationCenter.Infrastructure;
using CityCommunicationCenter.Infrastructure.Persistence;
using Microsoft.AspNetCore.Localization;
using OpenIddict.Validation.AspNetCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);
const string OpenCorsPolicy = "OpenCorsPolicy";

Directory.CreateDirectory(Path.Combine(builder.Environment.ContentRootPath, "logs"));

builder.Host.UseSerilog((context, services, loggerConfiguration) => loggerConfiguration
    .ReadFrom.Configuration(context.Configuration)
    .ReadFrom.Services(services)
    .Enrich.FromLogContext());

builder.Services.AddLocalization(options => options.ResourcesPath = "Resources");

var supportedCultures = new[]
{
    new CultureInfo("tr"),
    new CultureInfo("en")
};

builder.Services.Configure<RequestLocalizationOptions>(options =>
{
    options.DefaultRequestCulture = new RequestCulture("tr");
    options.SupportedCultures = supportedCultures;
    options.SupportedUICultures = supportedCultures;
    options.RequestCultureProviders =
    [
        new QueryStringRequestCultureProvider(),
        new CookieRequestCultureProvider(),
        new AcceptLanguageHeaderRequestCultureProvider()
    ];
});

builder.Services.AddCors(options =>
{
    options.AddPolicy(OpenCorsPolicy, policy =>
    {
        var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
        if (allowedOrigins is { Length: > 0 })
        {
            policy.WithOrigins(allowedOrigins);
        }
        else if (builder.Environment.IsDevelopment())
        {
            policy.SetIsOriginAllowed(_ => true);
        }
        else
        {
            throw new InvalidOperationException("Cors:AllowedOrigins must be configured in non-development environments.");
        }

        policy.AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()
              .WithExposedHeaders("X-Auth-Failure", "X-Original-File-Name", "Content-Disposition");
    });
});

var permitLimit = builder.Configuration.GetValue("RateLimiting:PermitLimit", 120);
var windowSeconds = builder.Configuration.GetValue("RateLimiting:WindowSeconds", 60);
var queueLimit = builder.Configuration.GetValue("RateLimiting:QueueLimit", 0);

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = permitLimit,
                Window = TimeSpan.FromSeconds(windowSeconds),
                QueueLimit = queueLimit,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                AutoReplenishment = true,
            }));
});

var tokenSigningKey = builder.Configuration["Authentication:SigningKey"];
if (string.IsNullOrWhiteSpace(tokenSigningKey))
{
    throw new InvalidOperationException("Authentication:SigningKey must be configured.");
}

var tokenIssuer = builder.Configuration["Authentication:Issuer"];
var tokenAudience = builder.Configuration["Authentication:Audience"];
if (string.IsNullOrWhiteSpace(tokenIssuer) || string.IsNullOrWhiteSpace(tokenAudience))
{
    throw new InvalidOperationException("Authentication issuer and audience must be configured.");
}
var dataProtectionKeysDirectory = builder.Configuration["DataProtection:KeysDirectory"];

var dataProtectionBuilder = builder.Services
    .AddDataProtection()
    .SetApplicationName("CityCommunicationCenter");

if (!string.IsNullOrWhiteSpace(dataProtectionKeysDirectory))
{
    Directory.CreateDirectory(dataProtectionKeysDirectory);
    dataProtectionBuilder.PersistKeysToFileSystem(new DirectoryInfo(dataProtectionKeysDirectory));
}

var signingKey = AuthenticationKeyFactory.CreateSigningKey(tokenSigningKey);

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme;
        options.DefaultScheme = OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme;
    })
    .AddCookie(AuthorizationPolicies.SessionCookieScheme, options =>
    {
        options.Cookie.Name = builder.Configuration["Authentication:SessionCookie:Name"] ?? "__Host-ccc-session";
        options.Cookie.HttpOnly = true;
        options.Cookie.Path = "/";
        options.Cookie.SecurePolicy = ParseCookieSecurePolicy(builder.Configuration["Authentication:SessionCookie:SecurePolicy"]);
        options.Cookie.SameSite = ParseSameSiteMode(builder.Configuration["Authentication:SessionCookie:SameSite"]);
        options.ExpireTimeSpan = TimeSpan.FromMinutes(builder.Configuration.GetValue("Authentication:SessionCookie:ExpireMinutes", 540));
        options.SlidingExpiration = true;
        options.LoginPath = PathString.Empty;
        options.AccessDeniedPath = PathString.Empty;
        options.Events = new CookieAuthenticationEvents
        {
            OnRedirectToLogin = context =>
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return Task.CompletedTask;
            },
            OnRedirectToAccessDenied = context =>
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                return Task.CompletedTask;
            },
            // Aynı kullanıcı başka yerden login olursa önceki cookie oturumu düşer (#6a6c805e).
            OnValidatePrincipal = async context =>
            {
                var principal = context.Principal;
                if (principal?.Identity?.IsAuthenticated != true)
                {
                    return;
                }

                var userIdValue = principal.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? principal.FindFirstValue("sub");
                var sessionIdValue = principal.FindFirstValue("ccc_sid");
                if (!Guid.TryParse(userIdValue, out var userId))
                {
                    return;
                }

                var db = context.HttpContext.RequestServices.GetRequiredService<IApplicationDbContext>();
                var activeSessionId = await db.Users.AsNoTracking()
                    .Where(user => user.UserId == userId)
                    .Select(user => user.ActiveSessionId)
                    .FirstOrDefaultAsync(context.HttpContext.RequestAborted);

                // Henüz hiç login rotasyonu yoksa (migration sonrası ilk oturum) eski cookie geçerli kalsın.
                if (!activeSessionId.HasValue)
                {
                    return;
                }

                if (!Guid.TryParse(sessionIdValue, out var cookieSessionId)
                    || cookieSessionId != activeSessionId.Value)
                {
                    context.RejectPrincipal();
                    await context.HttpContext.SignOutAsync(AuthorizationPolicies.SessionCookieScheme);
                    context.HttpContext.Response.Headers["X-Auth-Failure"] = "session-superseded";
                }
            }
        };
    })
    .AddNegotiate();

builder.Services.AddOpenIddict()
    .AddServer(options =>
    {
        options.SetIssuer(new Uri(tokenIssuer));
        options.SetAuthorizationEndpointUris("/connect/authorize");
        options.SetTokenEndpointUris("/connect/token");

        options.AllowPasswordFlow();
        // Native clients use the standards-based authorization-code flow.  The
        // existing password grant remains available for current web clients.
        options.AllowAuthorizationCodeFlow();
        // Mobil oturum, users.mobilesessionid ile sunucudan iptal edilebilir.
        options.AllowRefreshTokenFlow();
        options.RequireProofKeyForCodeExchange();
        options.RegisterScopes("openid", "profile", "email", "offline_access", "ccc_api");
        options.AcceptAnonymousClients();
        options.EnableDegradedMode();
        options.DisableAuthorizationStorage();
        options.DisableTokenStorage();
        options.DisableScopeValidation();
        options.AddEventHandler(OpenIddictAuthorizationRequestValidationHandler.Descriptor);
        options.AddEventHandler(OpenIddictPasswordGrantValidationHandler.Descriptor);

        options.DisableAccessTokenEncryption();
        options.SetAccessTokenLifetime(TimeSpan.FromHours(9));
        options.SetAuthorizationCodeLifetime(TimeSpan.FromMinutes(5));
        // Mobil oturum süreye bağlı değildir. Access token kısa ömürlüdür; uygulama
        // refresh token ile yeniler. Refresh token'ın bitiş tarihi yoktur. Oturum
        // çıkışta, şifre değişince veya yeni mobil giriş mobilesessionid'yi
        // temizleyince biter.
        options.SetRefreshTokenLifetime(null);
        // Access ve refresh token ilk anahtarla imzalanır. Kalıcı HMAC anahtar
        // önde olmalı; geçici RSA anahtarı yalnız identity token içindir ve
        // yeniden başlatınca access token'ı düşürmesin.
        options.AddSigningKey(signingKey);
        options.AddEphemeralSigningKey();
        options.AddEncryptionKey(AuthenticationKeyFactory.CreateEncryptionKey(signingKey));

        options.UseAspNetCore()
            .EnableAuthorizationEndpointPassthrough()
            .EnableTokenEndpointPassthrough();

        if (builder.Environment.IsDevelopment())
        {
            options.UseAspNetCore()
                .DisableTransportSecurityRequirement();
        }
    })
    .AddValidation(options =>
    {
        options.SetIssuer(new Uri(tokenIssuer));
        options.AddAudiences(tokenAudience);
        options.UseLocalServer();
        options.UseAspNetCore();
    });

builder.Services.AddAuthorization(options =>
{
    options.DefaultPolicy = new Microsoft.AspNetCore.Authorization.AuthorizationPolicyBuilder()
        .AddAuthenticationSchemes(OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme, AuthorizationPolicies.SessionCookieScheme)
        .RequireAuthenticatedUser()
        .Build();

    options.AddPolicy(AuthorizationPolicies.TenantMember, policy =>
    {
        policy.AddAuthenticationSchemes(OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme, AuthorizationPolicies.SessionCookieScheme);
        policy.RequireAuthenticatedUser();
        policy.RequireAssertion(context =>
            context.User.HasClaim(claim => claim.Type is "tenant_id" or "tenantId"));
    });

    options.AddPolicy(AuthorizationPolicies.PlatformAdmin, policy =>
    {
        policy.AddAuthenticationSchemes(OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme, AuthorizationPolicies.SessionCookieScheme);
        policy.RequireAuthenticatedUser();
        policy.RequireRole("SystemAdmin");
    });
});

builder.Services.AddMediator(options =>
{
    options.ServiceLifetime = ServiceLifetime.Scoped;
    options.Assemblies = [typeof(CityCommunicationCenter.Application.DependencyInjection).Assembly];
    options.PipelineBehaviors = [typeof(CityCommunicationCenter.Application.Behaviors.ValidationBehavior<,>)];
});

builder.Services.AddApplicationServices();
builder.Services.AddScoped<InitialPasswordSeeder>();
builder.Services.AddScoped<OneOffRandomAddressAssignment>();
builder.Services.AddScoped<GridListPager>();
builder.Services.AddScoped<IncomingRequestsGridComposer>();
builder.Services.AddScoped<CitizenRequestsGridComposer>();
builder.Services.AddScoped<ReturnedCitizenRequestsGridComposer>();
builder.Services.AddScoped<WallboardGridComposer>();

builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(o =>
{
    o.MultipartBodyLengthLimit = 6_000_000;
});

builder.Services.Configure<CityCommunicationCenter.Application.Features.Attachments.AttachmentStorageOptions>(o =>
    o.UploadRootPath = Path.Combine(builder.Environment.ContentRootPath, "uploads"));

builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi();
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddHostedService<LdapDailySyncHostedService>();
builder.Services.AddHostedService<OverdueJobSmsPollingHostedService>();
builder.Services.AddHostedService<ScheduledDatabaseBackupHostedService>();

builder.Services.AddSignalR();
builder.Services.AddSingleton<IUserIdProvider, CccUserIdProvider>();
builder.Services.AddSingleton<SignalRAccessTokenIssuer>();
builder.Services.AddScoped<INotificationPushService, SignalRNotificationPushService>();
builder.Services.AddSingleton(new BelediyeSoapAuthThrottle(
    builder.Configuration.GetSection(BelediyeSoapAuthThrottleOptions.SectionName).Get<BelediyeSoapAuthThrottleOptions>()
        ?? new BelediyeSoapAuthThrottleOptions()));

// Explicit maintenance mode exits before starting HTTP, migrations or seeders.
var repairMobile = builder.Configuration["RepairRoutedMobileDemo"];
if (!string.IsNullOrEmpty(repairMobile))
{
    if (!DemoMobileRouting.Enabled(builder.Configuration) || !Guid.TryParseExact(repairMobile, "D", out var requestId))
        throw new InvalidOperationException("A demo environment and a mobile request UUID are required.");
    builder.Services.AddScoped<ITenantContextAccessor, DemoRepairContext>();
    await using var maintenance = builder.Build();
    await DemoRepairContext.RunAsync(maintenance.Services, requestId);
    return;
}

var app = builder.Build();

var localizationOptions = app.Services.GetRequiredService<IOptions<RequestLocalizationOptions>>().Value;
app.UseRequestLocalization(localizationOptions);

var forwardedHeadersOptions = new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto | ForwardedHeaders.XForwardedHost
};
ConfigureForwardedHeaderTrust(builder.Configuration, app.Environment, forwardedHeadersOptions);

app.UseForwardedHeaders(forwardedHeadersOptions);

if (builder.Configuration.GetValue("Database:ApplyMigrationsOnStartup", app.Environment.IsDevelopment()))
{
    await using var scope = app.Services.CreateAsyncScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<CityCommunicationCenterDbContext>();
    await dbContext.Database.MigrateAsync();
    var passwordSeeder = scope.ServiceProvider.GetRequiredService<InitialPasswordSeeder>();
    await passwordSeeder.SeedAsync();
    var randomAddresses = scope.ServiceProvider.GetRequiredService<OneOffRandomAddressAssignment>();
    await randomAddresses.RunAsync();
}

app.UseRouting();
app.UseCors(OpenCorsPolicy);

// Serve uploaded files as static content
var uploadsPath = Path.Combine(builder.Environment.ContentRootPath, "uploads");
Directory.CreateDirectory(uploadsPath);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(uploadsPath),
    RequestPath = "/uploads"
});
app.UseMiddleware<ExceptionMiddleware>();
app.UseMiddleware<BelediyeSoapMiddleware>();
app.UseAuthentication();
app.UseMiddleware<LockedAccountMiddleware>();
app.UseAuthorization();
app.UseRateLimiter();
app.UseSerilogRequestLogging(options =>
{
    options.MessageTemplate = "HTTP {RequestMethod} {RequestPath} responded {StatusCode} in {Elapsed:0.0000} ms";
    options.GetLevel = (httpContext, elapsed, exception) =>
    {
        if (httpContext.Request.Path.StartsWithSegments("/health") || httpContext.Request.Path == "/")
        {
            return LogEventLevel.Debug;
        }

        if (exception is not null || httpContext.Response.StatusCode >= StatusCodes.Status500InternalServerError)
        {
            return LogEventLevel.Error;
        }

        if (httpContext.Response.StatusCode >= StatusCodes.Status400BadRequest)
        {
            return LogEventLevel.Warning;
        }

        return elapsed >= 1000
            ? LogEventLevel.Information
            : LogEventLevel.Debug;
    };
    options.EnrichDiagnosticContext = (diagnosticContext, httpContext) =>
    {
        diagnosticContext.Set("RequestHost", httpContext.Request.Host.Value ?? string.Empty);
        diagnosticContext.Set("RequestScheme", httpContext.Request.Scheme);
        diagnosticContext.Set("TraceIdentifier", httpContext.TraceIdentifier);
    };
});
app.MapGet("/", () => Results.Ok(new
{
    product = "City Communication Center",
    architecture = "Modular monolith",
    runtime = ".NET 10",
    status = "Backend foundation ready"
})).AllowAnonymous();

app.MapGet("/health", async (IConfiguration configuration, CancellationToken cancellationToken) =>
{
    var connectionString = configuration.GetConnectionString("CityCommunicationCenter");
    if (string.IsNullOrWhiteSpace(connectionString))
    {
        return Results.Problem("Connection string 'CityCommunicationCenter' is missing.", statusCode: StatusCodes.Status503ServiceUnavailable);
    }

    try
    {
        await using var scope = app.Services.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<CityCommunicationCenterDbContext>();
        await dbContext.Database.ExecuteSqlRawAsync("SELECT 1", cancellationToken);

        return Results.Ok(new
        {
            status = "Healthy",
            database = "Reachable"
        });
    }
    catch (Exception ex)
    {
        app.Logger.LogError(ex, "Health check failed: database unreachable.");
        return Results.Problem("Database connectivity check failed.", statusCode: StatusCodes.Status503ServiceUnavailable, title: "Unhealthy");
    }
}).AllowAnonymous().RequireCors(OpenCorsPolicy);

app.MapControllers().RequireCors(OpenCorsPolicy);
app.MapHub<NotificationHub>("/hubs/notifications").RequireCors(OpenCorsPolicy);

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi("/openapi/{documentName}.json").AllowAnonymous();
    app.MapScalarApiReference("/api-docs").AllowAnonymous();
}

app.Run();

static void ConfigureForwardedHeaderTrust(
    IConfiguration configuration,
    IWebHostEnvironment environment,
    ForwardedHeadersOptions options)
{
    var allowUntrustedForwardedHeaders = configuration.GetValue<bool>("ForwardedHeaders:AllowUntrustedForwardedHeaders");
    if (allowUntrustedForwardedHeaders)
    {
        if (!environment.IsDevelopment())
        {
            throw new InvalidOperationException("ForwardedHeaders:AllowUntrustedForwardedHeaders can only be enabled in Development.");
        }

        options.KnownIPNetworks.Clear();
        options.KnownProxies.Clear();
        return;
    }

    var knownProxies = configuration.GetSection("ForwardedHeaders:KnownProxies").Get<string[]>() ?? [];
    var knownNetworks = configuration.GetSection("ForwardedHeaders:KnownNetworks").Get<string[]>() ?? [];

    foreach (var proxy in knownProxies)
    {
        if (IPAddress.TryParse(proxy, out var address))
        {
            options.KnownProxies.Add(address);
        }
    }

    foreach (var network in knownNetworks)
    {
        if (System.Net.IPNetwork.TryParse(network, out var parsedNetwork))
        {
            options.KnownIPNetworks.Add(parsedNetwork);
        }
    }
}

static SameSiteMode ParseSameSiteMode(string? value)
{
    return string.Equals(value, "None", StringComparison.OrdinalIgnoreCase)
        ? SameSiteMode.None
        : string.Equals(value, "Strict", StringComparison.OrdinalIgnoreCase)
            ? SameSiteMode.Strict
            : SameSiteMode.Lax;
}

static CookieSecurePolicy ParseCookieSecurePolicy(string? value)
{
    return string.Equals(value, "None", StringComparison.OrdinalIgnoreCase)
        ? CookieSecurePolicy.None
        : string.Equals(value, "SameAsRequest", StringComparison.OrdinalIgnoreCase)
            ? CookieSecurePolicy.SameAsRequest
            : CookieSecurePolicy.Always;
}
