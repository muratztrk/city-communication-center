using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Application.Features.Admin;
using CityCommunicationCenter.Application.Features.InternalMessages;
using CityCommunicationCenter.Domain.Enums;

namespace CityCommunicationCenter.Api.Controllers.V1;

[Route("api/v1/admin")]
[TenantRequired]
[Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
public sealed class AdminController : ApiControllerBase
{
    private readonly IMediator _sender;

    public AdminController(IMediator sender)
    {
        _sender = sender;
    }

    [HttpGet("tenants/{tenantId:guid}/settings")]
    public async Task<ActionResult<TenantSettingsResponse>> GetTenantSettings(Guid tenantId, CancellationToken cancellationToken)
    {
        var settings = await _sender.Send(new GetTenantSettingsQuery(tenantId), cancellationToken);

        if (settings is null)
        {
            return NotFound();
        }

        return Ok(settings);
    }

    [HttpPut("tenants/{tenantId:guid}/settings")]
    public async Task<IActionResult> UpdateTenantSettings(
        Guid tenantId,
        [FromBody] UpdateTenantSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateTenantSettingsCommand(
                tenantId,
                request.DisplayName,
                request.DeploymentMode,
                request.Theme,
                request.Domain,
                request.DefaultSlaHours),
            cancellationToken);
        return NoContent();
    }

    [HttpPut("tenants/{tenantId:guid}/role-page-access")]
    public async Task<IActionResult> UpdateRolePageAccess(
        Guid tenantId,
        [FromBody] UpdateRolePageAccessRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(new UpdateRolePageAccessCommand(tenantId, request.MatrixJson), cancellationToken);
        return NoContent();
    }

    [HttpPut("tenants/{tenantId:guid}/mobile-role-page-access")]
    public async Task<IActionResult> UpdateMobileRolePageAccess(
        Guid tenantId,
        [FromBody] UpdateMobileRolePageAccessRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(new UpdateMobileRolePageAccessCommand(tenantId, request.MatrixJson), cancellationToken);
        return NoContent();
    }

    [HttpGet("tenants/{tenantId:guid}/citizen-auto-replies")]
    public async Task<ActionResult<CitizenAutoReplyTemplatesResponse>> GetCitizenAutoReplyTemplates(
        Guid tenantId,
        CancellationToken cancellationToken)
    {
        var templates = await _sender.Send(new GetCitizenAutoReplyTemplatesQuery(tenantId), cancellationToken);
        if (templates is null)
        {
            return NotFound();
        }

        return Ok(templates);
    }

    [HttpPut("tenants/{tenantId:guid}/citizen-auto-replies")]
    public async Task<IActionResult> UpdateCitizenAutoReplyTemplates(
        Guid tenantId,
        [FromBody] UpdateCitizenAutoReplyTemplatesRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(new UpdateCitizenAutoReplyTemplatesCommand(
            tenantId,
            request.ProcessingReceived,
            request.InProgress,
            request.Completed,
            request.Cancelled,
            request.Greeting,
            request.AfterHoursManagerSms,
            request.Greetings,
            request.AfterHoursStaffSms,
            request.AfterHoursManagerSmsEnabled,
            request.AfterHoursStaffSmsEnabled,
            request.SmsProcessingReceived,
            request.SmsProcessingReceivedEnabled,
            request.OverdueManagerSms,
            request.OverdueManagerSmsEnabled,
            request.OverdueStaffSms,
            request.OverdueStaffSmsEnabled,
            request.InProgressEnabled,
            request.Planned), cancellationToken);
        return NoContent();
    }

    [HttpGet("tenants/{tenantId:guid}/appearance")]
    public async Task<ActionResult<TenantAppearanceResponse>> GetTenantAppearance(Guid tenantId, CancellationToken cancellationToken)
    {
        var appearance = await _sender.Send(new GetTenantAppearanceQuery(tenantId), cancellationToken);
        if (appearance is null)
        {
            return NotFound();
        }

        return Ok(appearance);
    }

    [HttpPut("tenants/{tenantId:guid}/appearance")]
    public async Task<IActionResult> UpdateTenantAppearance(
        Guid tenantId,
        [FromBody] UpdateTenantAppearanceRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateTenantAppearanceCommand(
                tenantId,
                request.ThemePreset,
                request.PrimaryColor,
                request.SecondaryColor,
                request.AccentColor,
                request.NeutralColor,
                request.SurfaceColor,
                request.BackgroundColor,
                request.HeaderGradientFrom,
                request.HeaderGradientTo,
                request.SidebarBackgroundColor,
                request.SidebarForegroundColor,
                request.LogoUrl,
                request.LoginLogoUrl,
                request.PopupLogoUrl,
                request.LoginBackgroundImageUrl,
                request.LoginPageDescription),
            cancellationToken);

        return NoContent();
    }

    [HttpPost("tenants/{tenantId:guid}/appearance/logo")]
    [RequestSizeLimit(2_000_000)]
    public async Task<ActionResult<UploadTenantLogoResponse>> UploadTenantLogo(
        Guid tenantId,
        IFormFile? file,
        [FromQuery] string? kind,
        CancellationToken cancellationToken)
    {
        if (file is null) return BadRequest("Dosya bulunamadi.");
        var logoKind = ParseLogoKind(kind);
        var logoUrl = await _sender.Send(
            new UploadTenantLogoCommand(tenantId, logoKind, file.FileName, file.Length, file.OpenReadStream()),
            cancellationToken);
        return Ok(new UploadTenantLogoResponse(logoUrl));
    }

    [HttpPost("tenants/{tenantId:guid}/appearance/logo/restore-previous")]
    public async Task<ActionResult<TenantAppearanceResponse>> RestorePreviousTenantLogo(
        Guid tenantId,
        [FromQuery] string? kind,
        CancellationToken cancellationToken)
    {
        var appearance = await _sender.Send(
            new RestorePreviousTenantLogoCommand(tenantId, ParseLogoKind(kind)),
            cancellationToken);
        return Ok(appearance);
    }

    private static TenantLogoKind ParseLogoKind(string? kind)
        => kind?.Trim().ToLowerInvariant() switch
        {
            "login" => TenantLogoKind.Login,
            "popup" => TenantLogoKind.Popup,
            _ => TenantLogoKind.Institution,
        };

    [HttpGet("tenants/{tenantId:guid}/working-hours")]
    public async Task<ActionResult<WorkingHoursResponse>> GetWorkingHours(Guid tenantId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetWorkingHoursQuery(tenantId), cancellationToken);
        if (result is null)
        {
            return NotFound();
        }

        return Ok(result);
    }

    [HttpPut("tenants/{tenantId:guid}/working-hours")]
    public async Task<IActionResult> UpdateWorkingHours(
        Guid tenantId,
        [FromBody] UpdateWorkingHoursRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateWorkingHoursCommand(
                tenantId,
                request.Default,
                request.DepartmentOverrides),
            cancellationToken);

        return NoContent();
    }

    [HttpGet("tenants/{tenantId:guid}/ldap-settings")]
    public async Task<ActionResult<TenantLdapSettingsResponse>> GetTenantLdapSettings(Guid tenantId, CancellationToken cancellationToken)
    {
        var settings = await _sender.Send(new GetTenantLdapSettingsQuery(tenantId), cancellationToken);

        if (settings is null)
        {
            return NotFound();
        }

        return Ok(settings);
    }

    [HttpPut("tenants/{tenantId:guid}/ldap-settings")]
    public async Task<IActionResult> UpdateTenantLdapSettings(
        Guid tenantId,
        [FromBody] UpdateTenantLdapSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateTenantLdapSettingsCommand(
                tenantId,
                request.Enabled,
                request.Host,
                request.Port,
                request.UseSsl,
                request.IgnoreCertificateErrors,
                request.Domain,
                request.SearchBase,
                request.BindDn,
                request.BindPassword,
                request.ClearBindPassword,
                request.UserAttribute),
            cancellationToken);

        return NoContent();
    }

    [HttpPut("tenants/{tenantId:guid}/ldap-daily-sync")]
    public async Task<IActionResult> UpdateTenantLdapDailySync(
        Guid tenantId,
        [FromBody] UpdateTenantLdapDailySyncRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateTenantLdapDailySyncCommand(tenantId, request.DailySyncEnabled, request.DailySyncTime),
            cancellationToken);
        return NoContent();
    }

    [HttpPost("tenants/{tenantId:guid}/ldap-settings/test-connectivity")]
    public async Task<ActionResult<TestLdapConnectivityResponse>> TestLdapConnectivity(
        Guid tenantId,
        [FromBody] TestLdapConnectivityRequest request,
        [FromServices] ILdapAuthenticationService ldapService,
        CancellationToken cancellationToken)
    {
        var parameters = new LdapConnectivityTestParameters(
            request.Host ?? string.Empty,
            request.Port,
            request.UseSsl,
            request.IgnoreCertificateErrors,
            request.Domain,
            request.SearchBase,
            request.BindDn,
            request.BindPassword);

        var result = await ldapService.TestConnectivityAsync(parameters, cancellationToken);

        return Ok(new TestLdapConnectivityResponse(result.Success, result.Message));
    }

    [HttpPost("tenants/{tenantId:guid}/ldap-settings/test-user-credentials")]
    public async Task<ActionResult<TestLdapUserCredentialsResponse>> TestLdapUserCredentials(
        Guid tenantId,
        [FromBody] TestLdapUserCredentialsRequest request,
        [FromServices] ILdapAuthenticationService ldapService,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
        {
            return Ok(new TestLdapUserCredentialsResponse(false, null, null, "Username and password are required."));
        }

        var result = await ldapService.AuthenticateAsync(tenantId, request.Username, request.Password, cancellationToken);

        if (result is null)
        {
            return Ok(new TestLdapUserCredentialsResponse(false, null, null, "Authentication failed. Check username and password."));
        }

        return Ok(new TestLdapUserCredentialsResponse(true, result.DisplayName, result.Email, "Authentication successful."));
    }

    [HttpGet("tenants/{tenantId:guid}/authentication-policy")]
    public async Task<ActionResult<TenantAuthenticationPolicyResponse>> GetTenantAuthenticationPolicy(Guid tenantId, CancellationToken cancellationToken)
    {
        var settings = await _sender.Send(new GetTenantAuthenticationPolicyQuery(tenantId), cancellationToken);

        if (settings is null)
        {
            return NotFound();
        }

        return Ok(settings);
    }

    [HttpPut("tenants/{tenantId:guid}/authentication-policy")]
    public async Task<IActionResult> UpdateTenantAuthenticationPolicy(
        Guid tenantId,
        [FromBody] UpdateTenantAuthenticationPolicyRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateTenantAuthenticationPolicyCommand(
                tenantId,
                request.AutomaticSignInEnabled,
                request.AutomaticSignInMode,
                request.TrustedNetworkCidrs ?? [],
                request.TrustedProxyCidrs ?? [],
                request.IdentityHeaderName,
                request.RequireSecondFactorOutsideTrustedNetwork,
                request.SecondFactorProvider,
                request.CodeLength,
                request.CodeTtlSeconds,
                request.AllowMockCodePreview,
                request.WebhookUrl,
                request.RecaptchaEnabled),
            cancellationToken);

        return NoContent();
    }

    [HttpGet("tenants/{tenantId:guid}/sms-settings")]
    public async Task<ActionResult<SmsSettingsResponse>> GetSmsSettings(Guid tenantId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetSmsSettingsQuery(tenantId), cancellationToken);
        if (result is null)
        {
            return NotFound();
        }

        return Ok(result);
    }

    [HttpPut("tenants/{tenantId:guid}/sms-settings")]
    public async Task<IActionResult> UpdateSmsSettings(
        Guid tenantId,
        [FromBody] UpdateSmsSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateSmsSettingsCommand(
                tenantId,
                request.IsEnabled,
                request.LiveSendEnabled,
                request.Provider,
                request.ApiUrl,
                request.Username,
                request.Password,
                request.ClearPassword,
                request.Originator,
                request.ChargedNumber),
            cancellationToken);

        return NoContent();
    }

    [HttpPost("tenants/{tenantId:guid}/sms-settings/test")]
    public async Task<ActionResult<TestSmsResponse>> SendTestSms(
        Guid tenantId,
        [FromBody] TestSmsRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(
            new SendTestSmsCommand(tenantId, request.PhoneNumber, request.Text),
            cancellationToken);

        return Ok(new TestSmsResponse(result.Success, result.Message));
    }

    [HttpGet("tenants/{tenantId:guid}/file-storage-settings")]
    public async Task<ActionResult<FileStorageSettingsResponse>> GetFileStorageSettings(
        Guid tenantId,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetFileStorageSettingsQuery(tenantId), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("tenants/{tenantId:guid}/file-storage-settings")]
    public async Task<IActionResult> UpdateFileStorageSettings(
        Guid tenantId,
        [FromBody] UpdateFileStorageSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateFileStorageSettingsCommand(
                tenantId,
                request.NasHost,
                request.NasShareName,
                request.NasRootFolder,
                request.NasProtocol,
                request.NasUsername,
                request.NasPassword,
                request.ClearNasPassword,
                request.FtpHost,
                request.FtpPort,
                request.FtpPath,
                request.FtpProtocol,
                request.FtpUsername,
                request.FtpPassword,
                request.ClearFtpPassword),
            cancellationToken);
        return NoContent();
    }

    [HttpPost("tenants/{tenantId:guid}/file-storage-settings/test-connectivity")]
    public async Task<ActionResult<TestFileStorageConnectivityResponse>> TestFileStorageConnectivity(
        Guid tenantId,
        [FromBody] TestFileStorageConnectivityRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(
            new TestFileStorageConnectivityCommand(
                tenantId,
                request.NasHost,
                request.FtpHost,
                request.FtpPort),
            cancellationToken);
        return Ok(new TestFileStorageConnectivityResponse(result.Success, result.Message));
    }

    [HttpPost("tenants/{tenantId:guid}/file-storage-settings/test-nas-user")]
    public async Task<ActionResult<TestFileStorageNasUserResponse>> TestFileStorageNasUser(
        Guid tenantId,
        [FromBody] TestFileStorageNasUserRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(
            new TestFileStorageNasUserCommand(
                tenantId,
                request.Username,
                request.Password,
                request.NasHost,
                request.NasShareName,
                request.NasRootFolder,
                request.NasProtocol),
            cancellationToken);
        return Ok(new TestFileStorageNasUserResponse(result.Success, result.Message));
    }

    [HttpPost("tenants/{tenantId:guid}/social/conversation-media/probe")]
    public async Task<ActionResult<IReadOnlyList<SocialConversationMediaStorageProbeItemResponse>>> ProbeSocialConversationMedia(
        Guid tenantId,
        [FromBody] SocialConversationMediaMaintenanceRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(
            new ProbeSocialConversationMediaStorageQuery(tenantId, request.EntryIds),
            cancellationToken);
        return Ok(result);
    }

    [HttpPost("tenants/{tenantId:guid}/social/conversation-media/rearchive")]
    public async Task<ActionResult<IReadOnlyList<SocialConversationMediaRearchiveItemResponse>>> ReararchiveSocialConversationMedia(
        Guid tenantId,
        [FromBody] SocialConversationMediaMaintenanceRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(
            new ReararchiveSocialConversationMediaCommand(tenantId, request.EntryIds),
            cancellationToken);
        return Ok(result);
    }

    [HttpGet("tenants/{tenantId:guid}/database-backup-settings")]
    public async Task<ActionResult<DatabaseBackupSettingsResponse>> GetDatabaseBackupSettings(
        Guid tenantId,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetDatabaseBackupSettingsQuery(tenantId), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("tenants/{tenantId:guid}/database-backup-settings")]
    public async Task<IActionResult> UpdateDatabaseBackupSettings(
        Guid tenantId,
        [FromBody] UpdateDatabaseBackupSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateDatabaseBackupSettingsCommand(
                tenantId,
                request.NasHost,
                request.NasShareName,
                request.NasRootFolder,
                request.NasProtocol,
                request.NasUsername,
                request.NasPassword,
                request.ClearNasPassword),
            cancellationToken);
        return NoContent();
    }

    [HttpPut("tenants/{tenantId:guid}/database-backup-settings/schedule")]
    public async Task<IActionResult> UpdateDatabaseBackupSchedule(
        Guid tenantId,
        [FromBody] UpdateDatabaseBackupScheduleRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateDatabaseBackupScheduleCommand(
                tenantId,
                request.Enabled,
                request.Time,
                request.Days ?? []),
            cancellationToken);
        return NoContent();
    }

    [HttpPost("tenants/{tenantId:guid}/database-backup-settings/trigger")]
    public async Task<IActionResult> TriggerDatabaseBackup(Guid tenantId, CancellationToken cancellationToken)
    {
        await _sender.Send(new TriggerDatabaseBackupCommand(tenantId), cancellationToken);
        return NoContent();
    }

    [HttpGet("tenants/{tenantId:guid}/syslog-settings")]
    public async Task<ActionResult<SyslogSettingsResponse>> GetSyslogSettings(Guid tenantId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetSyslogSettingsQuery(tenantId), cancellationToken);
        return Ok(result);
    }

    [HttpPut("tenants/{tenantId:guid}/syslog-settings")]
    public async Task<IActionResult> UpdateSyslogSettings(
        Guid tenantId,
        [FromBody] UpdateSyslogSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateSyslogSettingsCommand(
                tenantId,
                request.IsEnabled,
                request.Host,
                request.Port,
                request.Format,
                request.Transport),
            cancellationToken);

        return NoContent();
    }

    [HttpGet("tenants/{tenantId:guid}/mail-notification-settings")]
    public async Task<ActionResult<MailNotificationSettingsResponse>> GetMailNotificationSettings(Guid tenantId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetMailNotificationSettingsQuery(tenantId), cancellationToken);
        return Ok(result);
    }

    [HttpPut("tenants/{tenantId:guid}/mail-notification-settings")]
    public async Task<IActionResult> UpdateMailNotificationSettings(
        Guid tenantId,
        [FromBody] UpdateMailNotificationSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateMailNotificationSettingsCommand(
                tenantId,
                request.IsEnabled,
                request.SmtpHostSpecified,
                request.SmtpHost,
                request.PortSpecified,
                request.Port,
                request.AuthenticationEnabled,
                request.Username,
                request.Password,
                request.ClearPassword,
                request.SecurityMode,
                request.DefaultReplyTo,
                request.IncomingMailEnabled,
                request.IncomingSubjectTemplate,
                request.IncomingBodyTemplate,
                request.ExcludedUsersEnabled,
                request.ExcludedUserIds,
                request.OverdueMailEnabled,
                request.OverdueSubjectTemplate,
                request.OverdueBodyTemplate,
                request.OverdueTaskMailEnabled,
                request.OverdueTaskSubjectTemplate,
                request.OverdueTaskBodyTemplate,
                request.AssignmentMailEnabled,
                request.AssignmentSubjectTemplate,
                request.AssignmentBodyTemplate),
            cancellationToken);

        return NoContent();
    }

    [HttpPost("tenants/{tenantId:guid}/mail-notification-settings/test")]
    public async Task<ActionResult<TestMailResponse>> SendTestMail(
        Guid tenantId,
        [FromBody] TestMailRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(
            new SendTestMailCommand(
                tenantId,
                request.SmtpHost,
                request.Port,
                request.AuthenticationEnabled,
                request.Username,
                request.Password,
                string.IsNullOrEmpty(request.Password),
                request.SecurityMode,
                request.DefaultReplyTo,
                request.RecipientEmail),
            cancellationToken);

        return Ok(new TestMailResponse(result.Success, result.Message));
    }

    [HttpGet("tenants/{tenantId:guid}/sla-weekend-settings")]
    public async Task<ActionResult<SlaWeekendSettingsResponse>> GetSlaWeekendSettings(Guid tenantId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetSlaWeekendSettingsQuery(tenantId), cancellationToken);
        return Ok(result);
    }

    [HttpPut("tenants/{tenantId:guid}/sla-weekend-settings")]
    public async Task<IActionResult> UpdateSlaWeekendSettings(
        Guid tenantId,
        [FromBody] UpdateSlaWeekendSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateSlaWeekendSettingsCommand(tenantId, request.ExcludeWeekends, request.ExemptDepartmentIds),
            cancellationToken);
        return NoContent();
    }

    [HttpGet("tenants/{tenantId:guid}/internal-messages-settings")]
    public async Task<ActionResult<InternalMessagesSettingsResponse>> GetInternalMessagesSettings(Guid tenantId, CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new GetInternalMessagesSettingsQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpPut("tenants/{tenantId:guid}/internal-messages-settings")]
    public async Task<IActionResult> UpdateInternalMessagesSettings(
        Guid tenantId,
        [FromBody] UpdateInternalMessagesSettingsRequest request,
        CancellationToken cancellationToken)
    {
        await _sender.Send(
            new UpdateInternalMessagesSettingsCommand(tenantId, request.ShowUserTitleInMessages),
            cancellationToken);
        return NoContent();
    }

    [HttpPost("workflows/publish")]
    [ProducesResponseType(StatusCodes.Status202Accepted)]
    public async Task<IActionResult> PublishWorkflow([FromBody] PublishWorkflowRequest request, CancellationToken cancellationToken)
    {
        var response = await _sender.Send(
            new PublishWorkflowCommand(request.WorkflowName, request.Version, request.Description),
            cancellationToken);

        return Accepted(response);
    }

    [HttpGet("audit-logs")]
    public async Task<IActionResult> GetAuditLogs(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetAuditLogsQuery(RequiredTenantId), cancellationToken);
        return await OkListOrGridAsync(response, cancellationToken, applyView: GridListPager.ApplyAuditScope);
    }

    [HttpGet("sms-outbound-logs")]
    public async Task<ActionResult<SmsOutboundLogsResponse>> GetSmsOutboundLogs(
        [FromQuery] DateTimeOffset? fromUtc,
        [FromQuery] DateTimeOffset? toUtc,
        [FromQuery] SmsOutboundKind? kind,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(
            new GetSmsOutboundLogsQuery(RequiredTenantId, fromUtc, toUtc, kind),
            cancellationToken);
        var pager = HttpContext.RequestServices.GetRequiredService<GridListPager>();
        var gridRequest = ReadGridListRequest();
        if (await pager.ShouldPageAsync(gridRequest, cancellationToken))
        {
            var scoped = GridListPager.ApplySmsScope(response.Items, gridRequest);
            var paged = await pager.PageIfExternalAsync(scoped, gridRequest, cancellationToken);
            if (paged is GridPageResponse<SmsOutboundLogItemResponse> page)
            {
                return Ok(response with { TotalMatching = page.TotalCount, Items = page.Items });
            }
        }

        return Ok(response);
    }

    [HttpGet("mail-outbound-logs")]
    public async Task<ActionResult<MailOutboundLogsResponse>> GetMailOutboundLogs(
        [FromQuery] DateTimeOffset? fromUtc,
        [FromQuery] DateTimeOffset? toUtc,
        [FromQuery] MailOutboundKind? kind,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(
            new GetMailOutboundLogsQuery(RequiredTenantId, fromUtc, toUtc, kind),
            cancellationToken);
        var pager = HttpContext.RequestServices.GetRequiredService<GridListPager>();
        var gridRequest = ReadGridListRequest();
        if (await pager.ShouldPageAsync(gridRequest, cancellationToken))
        {
            var paged = await pager.PageIfExternalAsync(response.Items, gridRequest, cancellationToken);
            if (paged is GridPageResponse<MailOutboundLogItemResponse> page)
            {
                return Ok(response with { TotalMatching = page.TotalCount, Items = page.Items });
            }
        }

        return Ok(response);
    }
}
