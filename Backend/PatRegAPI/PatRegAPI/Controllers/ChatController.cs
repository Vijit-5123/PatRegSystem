using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.DTOs.Chat;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Controllers;

[ApiController]
[Route("api/chat")]
[Authorize]
public class ChatController : ControllerBase
{
    private readonly IChatService _chatService;
    private readonly ILogger<ChatController> _logger;

    public ChatController(IChatService chatService, ILogger<ChatController> logger)
    {
        _chatService = chatService;
        _logger = logger;
    }

    // EXISTING ENDPOINT (UNCHANGED)
    [HttpPost("ask")]
    public async Task<IActionResult> AskQuestion([FromBody] ChatRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Query))
        {
            _logger.LogWarning("Chat request received with empty query");
            return BadRequest(new { message = "Query cannot be empty." });
        }

        _logger.LogInformation("Chat question received: {Query}", request.Query);

        var response = await _chatService.AskAsync(request.Query);

        _logger.LogInformation("Chat response returned: {Response}", response.Response);

        return Ok(response);
    }

    // NEW ENDPOINT: Streaming support (ADDITIVE - NO BREAKING CHANGES)
    [HttpPost("stream")]
    public async Task<IActionResult> AskStream([FromBody] ChatRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Query))
        {
            _logger.LogWarning("Streaming chat request received with empty query");
            return BadRequest(new { message = "Query cannot be empty." });
        }

        _logger.LogInformation("Streaming chat question received: {Query}", request.Query);

        try
        {
            // Get streaming response from service
            var httpResponse = await _chatService.AskStreamAsync(request.Query);

            if (!httpResponse.IsSuccessStatusCode)
            {
                // Handle error responses
                var errorContent = await httpResponse.Content.ReadAsStringAsync();
                _logger.LogError("Streaming service returned error: {Error}", errorContent);
                
                return StatusCode((int)httpResponse.StatusCode, new { message = errorContent });
            }

            // Get the stream from the HTTP response
            var stream = await httpResponse.Content.ReadAsStreamAsync();

            _logger.LogInformation("Streaming chat response started for query: {Query}", request.Query);

            // Return the stream as a file result with text/plain content type
            return File(stream, "text/plain", enableRangeProcessing: false);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in streaming chat endpoint for query: {Query}", request.Query);
            return StatusCode(500, new { message = "An error occurred while processing the streaming request." });
        }
    }
}