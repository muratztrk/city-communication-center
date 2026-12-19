using CityCommunicationCenter.Api.Services;
using CityCommunicationCenter.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Headers;
using CityCommunicationCenter.Application.Abstractions;
using CityCommunicationCenter.Application.Features.Social;
using CityCommunicationCenter.Application.Features;
using CityCommunicationCenter.Application.Abstractions.SocialMedia;
using CityCommunicationCenter.Domain.Enums;

namespace CityCommunicationCenter.Api.Controllers.V1;

[Route("api/v1/social/messages")]
[TenantRequired]
public sealed class SocialMessagesController : ApiControllerBase
{
    private readonly IMediator _sender;
    private readonly ISocialMediaSettingsProvider _settingsProvider;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IWebHostEnvironment _env;
    private readonly IConversationMediaRemoteArchive _mediaRemoteArchive;
    private readonly ILogger<SocialMessagesController> _logger;

    public SocialMessagesController(
        IMediator sender,
        ISocialMediaSettingsProvider settingsProvider,
        IHttpClientFactory httpClientFactory,
        IWebHostEnvironment env,
        IConversationMediaRemoteArchive mediaRemoteArchive,
        ILogger<SocialMessagesController> logger)
    {
        _sender = sender;
        _settingsProvider = settingsProvider;
        _httpClientFactory = httpClientFactory;
        _env = env;
        _mediaRemoteArchive = mediaRemoteArchive;
        _logger = logger;
    }

    [HttpGet("")]
    [ProducesResponseType<IEnumerable<SocialMessageSummaryResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<SocialMessageSummaryResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetSocialMessagesQuery(), cancellationToken);
        return Ok(response);
    }

    [HttpPost("")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    public async Task<IActionResult> Create(
        [FromBody] CreateSocialMessageRequest request,
        CancellationToken cancellationToken)
    {
        var channel = Enum.TryParse<SocialChannel>(request.Channel, ignoreCase: true, out var parsed)
            ? parsed
            : SocialChannel.Other;

        var messageId = await _sender.Send(
            new CreateSocialMessageCommand(
                CurrentContext.UserId ?? Guid.Empty,
                channel,
                request.CitizenHandle,
                request.Content,
                request.Category,
                request.Latitude,
                request.Longitude,
                request.CitizenConversationId),
            cancellationToken);

        return CreatedAtAction(nameof(GetById), new { messageId }, new { socialMessageId = messageId });
    }

    [HttpPut("{messageId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(
        Guid messageId,
        [FromBody] UpdateSocialMessageRequest request,
        CancellationToken cancellationToken)
    {
        var channel = Enum.TryParse<SocialChannel>(request.Channel, ignoreCase: true, out var parsed)
            ? parsed
            : SocialChannel.Other;

        var updated = await _sender.Send(
            new UpdateSocialMessageCommand(
                messageId,
                CurrentContext.UserId,
                channel,
                request.CitizenHandle,
                request.Content,
                request.Category,
                request.Latitude,
                request.Longitude),
            cancellationToken);
        if (!updated) return NotFound();
        return NoContent();
    }

    [HttpGet("{messageId:guid}")]
    [ProducesResponseType<SocialMessageDetailResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SocialMessageDetailResponse>> GetById(Guid messageId, CancellationToken cancellationToken)
    {
        var response = await _sender.Send(new GetSocialMessageByIdQuery(messageId), cancellationToken);
        if (response is null) return NotFound();
        return Ok(response);
    }

    [HttpPost("{messageId:guid}/categorize")]
    public async Task<IActionResult> Categorize(
        Guid messageId,
        [FromBody] CategorizeSocialMessageRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _sender.Send(
            new CategorizeSocialMessageCommand(messageId, CurrentContext.UserId, request.Category, request.Tags),
            cancellationToken);
        if (!updated) return NotFound();
        return NoContent();
    }

    [HttpPost("{messageId:guid}/route")]
    public async Task<IActionResult> Route(
        Guid messageId,
        [FromBody] RouteSocialMessageRequest request,
        [FromServices] CityCommunicationCenterDbContext db,
        [FromServices] IConfiguration configuration,
        CancellationToken cancellationToken)
    {
        // Route and link together so concurrent choices cannot create two jobs.
        await using var transaction = DemoMobileRouting.Enabled(configuration)
            ? await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable, cancellationToken)
            : null;
        var updated = await _sender.Send(
            new RouteSocialMessageCommand(messageId, CurrentContext.UserId, request.DepartmentId, request.UserId),
            cancellationToken);
        if (!updated) return NotFound();
        if (transaction is not null)
        {
            await DemoMobileRouting.ConvertRoutedAsync(db, _sender, RequiredTenantId,
                messageId, CurrentContext.ActiveDepartmentId, cancellationToken);
            await transaction.CommitAsync(cancellationToken);
        }
        return NoContent();
    }

    [HttpPost("{messageId:guid}/convert")]
    [HttpPost("{messageId:guid}/convert-to-job")]
    public async Task<ActionResult<JobSummaryResponse>> ConvertToJob(
        Guid messageId,
        [FromBody] ConvertSocialMessageToJobRequest request,
        CancellationToken cancellationToken)
    {
        var job = await _sender.Send(
            new ConvertSocialMessageToJobCommand(
                messageId,
                CurrentContext.UserId,
                request.Title,
                request.Description,
                request.OwnerDepartmentId,
                request.Priority,
                request.DueDateUtc,
                request.RequestType,
                request.TargetDepartmentIds,
                request.IsProject,
                request.StartDateUtc,
                request.Neighborhood,
                request.Street,
                request.StreetNo,
                request.OpenAddress,
                request.CitizenName,
                request.CitizenPhone,
                request.Latitude,
                request.Longitude,
                request.LocationMapsUrl),
            cancellationToken);
        if (job is null) return NotFound();

        return CreatedAtAction(
            nameof(JobsController.GetById),
            "Jobs",
            new { jobId = job.JobId },
            job);
    }

    [HttpDelete("{messageId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid messageId, CancellationToken cancellationToken)
    {
        var deleted = await _sender.Send(
            new DeleteSocialMessageCommand(messageId, CurrentContext.TenantId!.Value),
            cancellationToken);
        if (!deleted) return NotFound();
        return NoContent();
    }

    [HttpGet("{messageId:guid}/conversation")]
    [ProducesResponseType<IReadOnlyList<SocialConversationEntryDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<SocialConversationEntryDto>>> GetConversation(
        Guid messageId,
        CancellationToken cancellationToken)
    {
        var entries = await _sender.Send(new GetSocialConversationQuery(messageId), cancellationToken);
        return Ok(entries);
    }

    [HttpPost("{messageId:guid}/reply")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Reply(
        Guid messageId,
        [FromBody] SocialReplyRequest request,
        CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new ReplyToSocialMessageCommand(
                messageId,
                CurrentContext.UserId,
                request.Content,
                request.SendImmediately,
                request.WhatsAppTemplateId,
                request.WhatsAppTemplateName,
                request.WhatsAppTemplateLanguage),
            cancellationToken);
        if (!ok) return NotFound();
        return NoContent();
    }

    [HttpPost("{messageId:guid}/reply/attachment")]
    [RequestSizeLimit(16_000_000)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ReplyWithAttachment(
        Guid messageId,
        [FromForm] SocialReplyAttachmentRequest request,
        CancellationToken cancellationToken)
    {
        if (request.File is null || request.File.Length <= 0)
        {
            return BadRequest("Dosya bulunamadi.");
        }

        await using var stream = request.File.OpenReadStream();
        using var memory = new MemoryStream();
        await stream.CopyToAsync(memory, cancellationToken);

        var ok = await _sender.Send(
            new ReplyToSocialMessageAttachmentCommand(
                messageId,
                CurrentContext.UserId,
                request.Content,
                request.File.FileName,
                request.File.ContentType,
                memory.ToArray(),
                request.SendImmediately),
            cancellationToken);

        if (!ok) return NotFound();
        return NoContent();
    }

    [HttpPost("{messageId:guid}/conversation/internal")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> AddInternalConversationMessage(
        Guid messageId,
        [FromBody] SocialInternalConversationMessageRequest request,
        CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new AddInternalConversationMessageCommand(messageId, request.DepartmentId, CurrentContext.UserId, request.Content),
            cancellationToken);
        if (!ok) return NotFound();
        return NoContent();
    }

    /// <summary>Beklemedeki bir yanıtı vatandaşa iletir (yalnızca Vatandaş Operatörü/SystemAdmin) — card #1091.</summary>
    [HttpPost("{messageId:guid}/conversation/{entryId:guid}/send")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SendPendingConversationEntry(
        Guid messageId,
        Guid entryId,
        CancellationToken cancellationToken)
    {
        var result = await _sender.Send(
            new SendPendingConversationEntryCommand(messageId, entryId, CurrentContext.UserId),
            cancellationToken);
        if (!result.Found) return NotFound();
        return NoContent();
    }

    /// <summary>Beklemedeki bir yanıtın metnini düzenler (yalnızca Vatandaş Operatörü/SystemAdmin) — card #1094.</summary>
    [HttpPost("{messageId:guid}/conversation/{entryId:guid}/edit")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> EditPendingConversationEntry(
        Guid messageId,
        Guid entryId,
        [FromBody] SocialReplyRequest request,
        CancellationToken cancellationToken)
    {
        var ok = await _sender.Send(
            new EditPendingConversationEntryCommand(messageId, entryId, request.Content, CurrentContext.UserId),
            cancellationToken);
        if (!ok) return NotFound();
        return NoContent();
    }

    /// <summary>Proxies WhatsApp media (image/video/audio/document) through the server.</summary>
    [HttpGet("{messageId:guid}/conversation/media/{entryId:guid}")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetMedia(
        Guid messageId,
        Guid entryId,
        CancellationToken cancellationToken)
    {
        var tenantId = CurrentContext.TenantId ?? Guid.Empty;
        if (tenantId == Guid.Empty)
            return Unauthorized();

        var entry = await _sender.Send(new GetSocialConversationQuery(messageId), cancellationToken);
        var target = entry.FirstOrDefault(e => e.EntryId == entryId);
        if (target is null || string.IsNullOrWhiteSpace(target.MediaId))
            return NotFound();

        var originalFileName = TryParseOutboundAttachmentFileName(target.Content);
        var sourceMessageId = target.SocialMessageId ?? messageId;
        var sourceMessage = await _sender.Send(new GetSocialMessageByIdQuery(sourceMessageId), cancellationToken);
        var remoteChannel = sourceMessage?.Channel ?? SocialChannel.WhatsApp.ToString();
        var remoteFolderCandidates = ConversationMediaRemotePathHelper.BuildFolderCandidates(
            sourceMessage?.CitizenHandle,
            sourceMessage?.CitizenConversationPhone);
        var remoteFileNames = ConversationLocalMediaStore.BuildRemoteFileNameCandidates(
            originalFileName,
            entryId,
            target.MediaMimeType);
        var remoteFileName = ConversationLocalMediaStore.ResolveRemoteFileName(
            originalFileName,
            entryId,
            target.MediaMimeType);
        var remoteEnabled = await _mediaRemoteArchive.IsEnabledAsync(tenantId, cancellationToken);

        // Yerel kopya varsa Graph'a gitmeden servis et (Pending / süresi dolmuş WA medya — R421).
        // Gelen medyada `MediaId` Meta kimliği olarak kalır; yerel dosya entry kimliğinden bulunur (#6aac5ca5).
        var uploadRoot = Path.Combine(_env.ContentRootPath, "uploads");
        var localPath = ConversationLocalMediaStore.ResolveFullPath(uploadRoot, target.MediaId)
            ?? ConversationLocalMediaStore.ResolveEntryFullPath(uploadRoot, tenantId, entryId);

        if (remoteEnabled && remoteFolderCandidates.Count > 0)
        {
            foreach (var remoteFolder in remoteFolderCandidates)
            {
                var remoteBytes = await _mediaRemoteArchive.TryReadAsync(
                    tenantId,
                    remoteChannel,
                    remoteFolder,
                    remoteFileNames,
                    cancellationToken);
                if (remoteBytes is { Length: > 0 })
                {
                    ConversationLocalMediaStore.TryDelete(localPath);
                    var remoteContentType = target.MediaMimeType ?? "application/octet-stream";
                    SetOriginalFileNameHeader(Response, originalFileName ?? remoteFileName);
                    return File(remoteBytes, remoteContentType, fileDownloadName: originalFileName ?? remoteFileName);
                }
            }
        }

        if (localPath is not null)
        {
            var contentType = target.MediaMimeType ?? "application/octet-stream";
            var localName = originalFileName ?? Path.GetFileName(localPath);
            SetOriginalFileNameHeader(Response, localName);
            return PhysicalFile(localPath, contentType, fileDownloadName: localName);
        }

        // NAS/FTP doluysa Meta Graph yedek kaynak değildir: yerelde ve uzak paylaşımda yoksa
        // 404. Aksi halde NAS'tan silinen dosya ~1 hafta Graph'tan geri gelir ve cache-on-read
        // paylaşımı yeniden doldurur (#3953).
        if (remoteEnabled)
        {
            return NotFound();
        }

        var settings = _settingsProvider.GetSettings(tenantId)?.WhatsApp;
        if (string.IsNullOrWhiteSpace(settings?.AccessToken))
            return NotFound();

        var httpClient = _httpClientFactory.CreateClient("WhatsAppMedia");
        httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", settings.AccessToken);

        // Step 1: Get download URL from Graph API
        var metaResp = await httpClient.GetAsync(
            $"https://graph.facebook.com/v25.0/{target.MediaId}",
            cancellationToken);

        if (!metaResp.IsSuccessStatusCode) return NotFound();

        var metaJson = await metaResp.Content.ReadAsStringAsync(cancellationToken);
        using var doc = System.Text.Json.JsonDocument.Parse(metaJson);
        var downloadUrl = doc.RootElement.TryGetProperty("url", out var urlProp) ? urlProp.GetString() : null;
        if (string.IsNullOrWhiteSpace(downloadUrl)) return NotFound();

        // Step 2: Download and stream — Content-Disposition'daki orijinal adı koru (#6a75c6fa).
        var fileResp = await httpClient.GetAsync(downloadUrl, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
        if (!fileResp.IsSuccessStatusCode) return NotFound();

        var graphContentType = target.MediaMimeType ?? fileResp.Content.Headers.ContentType?.MediaType ?? "application/octet-stream";
        var graphFileName = fileResp.Content.Headers.ContentDisposition?.FileNameStar
            ?? fileResp.Content.Headers.ContentDisposition?.FileName;
        graphFileName = string.IsNullOrWhiteSpace(graphFileName)
            ? null
            : Path.GetFileName(graphFileName.Trim().Trim('"'));
        var downloadName = originalFileName ?? graphFileName;
        SetOriginalFileNameHeader(Response, downloadName);

        // Graph'tan gelen içeriği ilk erişimde yerel diske al; bu kayıt için Meta süresi dolduğunda
        // önizleme/indirme çalışmaya devam eder (#6aac5ca5). Büyük dosyalar belleğe alınmaz, doğrudan akar.
        var contentLength = fileResp.Content.Headers.ContentLength;
        if (contentLength is > 0 and <= MaxCacheableConversationMediaBytes)
        {
            var content = await fileResp.Content.ReadAsByteArrayAsync(cancellationToken);
            await TryCacheConversationMediaAsync(
                uploadRoot,
                tenantId,
                entryId,
                target.MediaMimeType ?? graphContentType,
                content,
                remoteEnabled,
                remoteChannel,
                remoteFolderCandidates.FirstOrDefault(),
                remoteFileName,
                cancellationToken);

            return File(content, graphContentType, fileDownloadName: downloadName);
        }

        var stream = await fileResp.Content.ReadAsStreamAsync(cancellationToken);
        return File(stream, graphContentType, fileDownloadName: downloadName);
    }

    private const long MaxCacheableConversationMediaBytes = 25L * 1024 * 1024;

    private async Task TryCacheConversationMediaAsync(
        string uploadRoot,
        Guid tenantId,
        Guid entryId,
        string? mimeType,
        byte[] content,
        bool remoteEnabled,
        string channel,
        string? citizenPhone,
        string fileName,
        CancellationToken cancellationToken)
    {
        try
        {
            // Uzantı yalnız MIME beyaz listesinden gelir; `uploads/` statik servis edildiği için
            // Graph'ın bildirdiği dosya adına güvenilmez (#6aac5ca5).
            var localMediaId = ConversationLocalMediaStore.BuildLocalMediaIdFromMimeType(
                tenantId,
                entryId,
                mimeType);

            var localPath = await ConversationLocalMediaStore.SaveAsync(
                uploadRoot,
                localMediaId,
                content,
                cancellationToken);
            if (remoteEnabled && !string.IsNullOrWhiteSpace(citizenPhone))
            {
                await _mediaRemoteArchive.EnqueueAsync(
                    tenantId,
                    channel,
                    citizenPhone,
                    localPath,
                    fileName,
                    cancellationToken);
            }
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            _logger.LogWarning(
                exception,
                "WhatsApp medya kopyası oluşturulamadı. EntryId: {EntryId}",
                entryId);
        }
    }

    /// <summary>Konuşma içeriğindeki <c>[Dosya eki: …]</c> işaretinden orijinal adı okur.</summary>
    private static string? TryParseOutboundAttachmentFileName(string? content)
    {
        if (string.IsNullOrWhiteSpace(content)) return null;
        var match = System.Text.RegularExpressions.Regex.Match(
            content.Trim(),
            @"\[Dosya eki:\s*(.+?)\]",
            System.Text.RegularExpressions.RegexOptions.IgnoreCase | System.Text.RegularExpressions.RegexOptions.CultureInvariant);
        if (!match.Success) return null;
        var name = Path.GetFileName(match.Groups[1].Value.Trim());
        return string.IsNullOrWhiteSpace(name) ? null : name;
    }

    private static void SetOriginalFileNameHeader(HttpResponse response, string? fileName)
    {
        if (string.IsNullOrWhiteSpace(fileName)) return;
        // Non-ASCII dosya adları için URL-encode; FE decode eder (#6a75c6fa).
        response.Headers["X-Original-File-Name"] = Uri.EscapeDataString(fileName.Trim());
    }
}

public sealed class SocialReplyAttachmentRequest
{
    public IFormFile? File { get; set; }
    public string? Content { get; set; }
    public bool SendImmediately { get; set; }
}
