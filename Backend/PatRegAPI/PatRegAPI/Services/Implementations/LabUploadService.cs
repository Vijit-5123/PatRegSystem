using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Services.Implementations;

public class LabUploadService : ILabUploadService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<LabUploadService> _logger;
    private const string AI_SERVICE_URL = "http://localhost:8001/extract-lab-data";

    public LabUploadService(HttpClient httpClient, ILogger<LabUploadService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<string> ExtractLabValuesAsync(IFormFile file)
    {
        try
        {
            _logger.LogInformation("Sending file {FileName} to AI service for extraction", file.FileName);

            using var content = new MultipartFormDataContent();
            using var fileStream = file.OpenReadStream();
            using var streamContent = new StreamContent(fileStream);
            
            streamContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(file.ContentType);
            content.Add(streamContent, "file", file.FileName);

            var response = await _httpClient.PostAsync(AI_SERVICE_URL, content);

            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                _logger.LogError("AI service returned error: {StatusCode} - {Error}", response.StatusCode, errorContent);
                throw new Exception($"AI service failed with status {response.StatusCode}: {errorContent}");
            }

            var jsonResponse = await response.Content.ReadAsStringAsync();
            _logger.LogInformation("Successfully extracted lab values from {FileName}", file.FileName);

            return jsonResponse;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Failed to connect to AI service at {Url}", AI_SERVICE_URL);
            throw new Exception("Unable to connect to AI service. Please ensure the service is running.", ex);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error extracting lab values from file {FileName}", file.FileName);
            throw;
        }
    }
}
