using System.Text;
using System.Text.Json;
using PatRegAPI.DTOs.Chat;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Services.Implementations;

public class ChatService : IChatService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<ChatService> _logger;
    private readonly string _baseUrl;

    public ChatService(IHttpClientFactory httpClientFactory, ILogger<ChatService> logger, IConfiguration config)
    {
        _httpClientFactory = httpClientFactory;
        _logger = logger;
        _baseUrl = config["AIService:BaseUrl"] ?? "http://localhost:8000";
    }

    // EXISTING METHOD (UNCHANGED)
    public async Task<ChatResponseDto> AskAsync(string query)
    {
        // Fix 5: Validate query length
        if (query.Length > 500)
        {
            _logger.LogWarning("Query rejected - too long: {Length} characters", query.Length);
            return new ChatResponseDto { Response = "Query too long. Please shorten your question." };
        }

        _logger.LogInformation("Sending query to AI chatbot service: {Query}", query);

        var url = $"{_baseUrl}/chat";

        try
        {
            var client = _httpClientFactory.CreateClient();
            // Fix 4: Timeout protection for LLM calls
            client.Timeout = TimeSpan.FromSeconds(30);

            var payload = JsonSerializer.Serialize(new { query });
            var content = new StringContent(payload, Encoding.UTF8, "application/json");

            var httpResponse = await client.PostAsync(url, content);

            if (!httpResponse.IsSuccessStatusCode)
            {
                var error = await httpResponse.Content.ReadAsStringAsync();
                // Fix 2: Include query context in error log
                _logger.LogError("AI service returned error for query: {Query} — Status: {StatusCode}, Error: {Error}", query, httpResponse.StatusCode, error);
                return new ChatResponseDto { Response = "AI service is currently unavailable. Please try again later." };
            }

            var json = await httpResponse.Content.ReadAsStringAsync();
            _logger.LogInformation("AI chatbot response received for query: {Query} — Response: {Response}", query, json);

            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            var result = JsonSerializer.Deserialize<ChatResponseDto>(json, options);

            // Fix 3: Handle null or empty response from Python
            if (string.IsNullOrWhiteSpace(result?.Response))
            {
                _logger.LogWarning("AI service returned empty response for query: {Query}", query);
                return new ChatResponseDto { Response = "No response received from AI service." };
            }

            return result;
        }
        catch (TaskCanceledException ex)
        {
            // Fix 4: Catch timeout specifically
            _logger.LogError(ex, "AI service request timed out for query: {Query}", query);
            return new ChatResponseDto { Response = "AI service timed out. Please try again." };
        }
        catch (HttpRequestException ex)
        {
            // Fix 2: Include query in connection error log
            _logger.LogError(ex, "Failed to connect to AI chatbot service at {Url} for query: {Query}", url, query);
            return new ChatResponseDto { Response = "Unable to connect to AI service. Please ensure the service is running." };
        }
        catch (Exception ex)
        {
            // Fix 2: Include query in unexpected error log
            _logger.LogError(ex, "Unexpected error calling AI service for query: {Query}", query);
            return new ChatResponseDto { Response = "An unexpected error occurred. Please try again." };
        }
    }

    // NEW METHOD: Streaming support (ADDITIVE - NO BREAKING CHANGES)
    public async Task<HttpResponseMessage> AskStreamAsync(string query)
    {
        // Validate query length (same as non-streaming)
        if (query.Length > 500)
        {
            _logger.LogWarning("Streaming query rejected - too long: {Length} characters", query.Length);
            
            // Return error as streaming response
            var errorContent = new StringContent("Query too long. Please shorten your question.", Encoding.UTF8, "text/plain");
            var errorResponse = new HttpResponseMessage(System.Net.HttpStatusCode.BadRequest)
            {
                Content = errorContent
            };
            return errorResponse;
        }

        _logger.LogInformation("Sending streaming query to AI chatbot service: {Query}", query);

        var url = $"{_baseUrl}/chat/stream";

        try
        {
            var client = _httpClientFactory.CreateClient();
            
            // Longer timeout for streaming (responses come gradually)
            client.Timeout = TimeSpan.FromSeconds(60);

            var payload = JsonSerializer.Serialize(new { query });
            var request = new HttpRequestMessage(HttpMethod.Post, url);
            request.Content = new StringContent(payload, Encoding.UTF8, "application/json");

            // CRITICAL: Use ResponseHeadersRead to enable streaming
            var httpResponse = await client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead);

            if (!httpResponse.IsSuccessStatusCode)
            {
                var error = await httpResponse.Content.ReadAsStringAsync();
                _logger.LogError("AI streaming service returned error for query: {Query} — Status: {StatusCode}, Error: {Error}", query, httpResponse.StatusCode, error);
                
                // Return error response
                var errorContent = new StringContent("AI service is currently unavailable. Please try again later.", Encoding.UTF8, "text/plain");
                var errorResponse = new HttpResponseMessage(System.Net.HttpStatusCode.ServiceUnavailable)
                {
                    Content = errorContent
                };
                return errorResponse;
            }

            _logger.LogInformation("AI streaming chatbot response started for query: {Query}", query);

            // Return the raw streaming response
            return httpResponse;
        }
        catch (TaskCanceledException ex)
        {
            _logger.LogError(ex, "AI streaming service request timed out for query: {Query}", query);
            
            var errorContent = new StringContent("AI service timed out. Please try again.", Encoding.UTF8, "text/plain");
            var errorResponse = new HttpResponseMessage(System.Net.HttpStatusCode.RequestTimeout)
            {
                Content = errorContent
            };
            return errorResponse;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Failed to connect to AI streaming chatbot service at {Url} for query: {Query}", url, query);
            
            var errorContent = new StringContent("Unable to connect to AI service. Please ensure the service is running.", Encoding.UTF8, "text/plain");
            var errorResponse = new HttpResponseMessage(System.Net.HttpStatusCode.ServiceUnavailable)
            {
                Content = errorContent
            };
            return errorResponse;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error calling AI streaming service for query: {Query}", query);
            
            var errorContent = new StringContent("An unexpected error occurred. Please try again.", Encoding.UTF8, "text/plain");
            var errorResponse = new HttpResponseMessage(System.Net.HttpStatusCode.InternalServerError)
            {
                Content = errorContent
            };
            return errorResponse;
        }
    }
}