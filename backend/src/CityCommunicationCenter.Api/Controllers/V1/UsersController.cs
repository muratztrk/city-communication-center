using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Application.Features.Users;

namespace CityCommunicationCenter.Api.Controllers.V1;

[Route("api/v1/users")]
[TenantRequired]
public sealed class UsersController : ApiControllerBase
{
    private readonly IMediator _sender;

    public UsersController(IMediator sender)
    {
        _sender = sender;
    }

    [HttpGet("")]
    [ProducesResponseType<IEnumerable<UserSummaryResponse>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetUsersQuery(), cancellationToken);
        return await OkListOrGridAsync(response, cancellationToken, GridListPager.UserDisplayValue);
    }

    [HttpGet("management-context")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<UserManagementContextResponse>(StatusCodes.Status200OK)]
    public async Task<ActionResult<UserManagementContextResponse>> GetManagementContext(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetUserManagementContextQuery(), cancellationToken);
        return Ok(response);
    }

    [HttpGet("search")]
    [ProducesResponseType<IEnumerable<UserLookupResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<UserLookupResponse>>> Search(
        [FromQuery] string? query,
        [FromQuery] Guid? departmentId,
        [FromQuery] bool displayNameOnly = false,
        CancellationToken cancellationToken = default)
    {
        var response = await _sender.Send(new SearchUsersQuery(query, departmentId, displayNameOnly), cancellationToken);
        return Ok(response);
    }

    [HttpGet("directory-search")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<IEnumerable<DirectoryUserLookupResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<DirectoryUserLookupResponse>>> SearchDirectory(
        [FromQuery] string query,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new SearchDirectoryUsersQuery(query), cancellationToken);
        return Ok(response);
    }

    [HttpGet("directory-departments")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<IEnumerable<string>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<string>>> ListDirectoryDepartments(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new ListDirectoryDepartmentsQuery(), cancellationToken);
        return Ok(response);
    }

    [HttpGet("directory-users")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<IEnumerable<DirectoryUserLookupResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<DirectoryUserLookupResponse>>> ListDirectoryUsers(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new ListDirectoryUsersQuery(), cancellationToken);
        return Ok(response);
    }

    [HttpPost("")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<UserSummaryResponse>(StatusCodes.Status201Created)]
    public async Task<ActionResult<UserSummaryResponse>> Create(
        [FromBody] CreateUserRequest request,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(
            new CreateUserCommand(
                request.Username,
                request.DisplayName,
                request.Email,
                request.Password,
                request.DepartmentId ?? Guid.Empty,
                request.AdditionalDepartmentIds,
                request.RoleCode,
                request.AdditionalRoleCodes,
                request.IsActive,
                request.SourceType,
                request.ExternalIdentityId,
                request.LdapDepartmentName,
                request.Title,
                request.Phone,
                request.SkipManagerQuota,
                request.MobilePhone),
            cancellationToken);

        return CreatedAtAction(nameof(GetAll), response);
    }

    [HttpPost("sync/ad")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<SyncDirectoryResult>(StatusCodes.Status202Accepted)]
    public async Task<ActionResult<SyncDirectoryResult>> SyncFromDirectory(CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new SyncDirectoryCommand(), cancellationToken);
        return Accepted(result);
    }

    [HttpPost("ldap/delete-unused")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<DeleteUnusedLdapUsersResult>(StatusCodes.Status200OK)]
    public async Task<ActionResult<DeleteUnusedLdapUsersResult>> DeleteUnusedLdapUsers(CancellationToken cancellationToken)
    {
        var result = await _sender.Send(new DeleteUnusedLdapUsersCommand(), cancellationToken);
        return Ok(result);
    }

    [HttpPut("{userId:guid}")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType<UserSummaryResponse>(StatusCodes.Status200OK)]
    public async Task<ActionResult<UserSummaryResponse>> Update(
        Guid userId,
        [FromBody] UpdateUserRequest request,
        CancellationToken cancellationToken)
    {
        var response = await _sender.Send(
            new UpdateUserCommand(
                userId,
                request.DepartmentId,
                request.AdditionalDepartmentIds,
                request.RoleCode,
                request.AdditionalRoleCodes,
                request.IsActive,
                request.Username,
                request.DisplayName,
                request.Email,
                request.Title,
                request.SkipManagerQuota,
                request.MobilePhone,
                request.Phone,
                request.Password),
            cancellationToken);

        return Ok(response);
    }

    [HttpDelete("{userId:guid}")]
    [Authorize(Policy = AuthorizationPolicies.PlatformAdmin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Delete(Guid userId, CancellationToken cancellationToken)
    {
        await _sender.Send(new DeleteUserCommand(userId), cancellationToken);
        return NoContent();
    }
}
