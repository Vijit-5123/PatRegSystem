using PatRegAPI.DTOs.Chat;

namespace PatRegAPI.Services.Interfaces;

public interface IChatService
{
    Task<ChatResponseDto> AskAsync(string query);
    
    // NEW: Streaming method (ADDITIVE - NO BREAKING CHANGES)
    Task<HttpResponseMessage> AskStreamAsync(string query);
}