using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.DTOs;
using PatRegAPI.Services.Interfaces;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace PatRegAPI.Controllers;

[ApiController]
[Route("api/lab/upload")]
[Authorize(Roles = "Admin,Doctor")]
public class LabUploadController : ControllerBase
{
    private readonly ILabUploadService _labUploadService;
    private readonly ILogger<LabUploadController> _logger;
    private static readonly string[] AllowedExtensions = { ".pdf", ".jpg", ".jpeg", ".png" };
    private const long MaxFileSize = 10 * 1024 * 1024; // 10MB

    public LabUploadController(ILabUploadService labUploadService, ILogger<LabUploadController> logger)
    {
        _labUploadService = labUploadService;
        _logger = logger;
    }

    [HttpPost]
    public async Task<IActionResult> UploadLabReport(IFormFile file)
    {
        try
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { message = "No file uploaded" });
            }

            if (file.Length > MaxFileSize)
            {
                return BadRequest(new { message = $"File size exceeds maximum limit of {MaxFileSize / (1024 * 1024)}MB" });
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!AllowedExtensions.Contains(extension))
            {
                return BadRequest(new { message = $"Invalid file type. Allowed types: {string.Join(", ", AllowedExtensions)}" });
            }

            _logger.LogInformation("Processing lab report upload: {FileName}", file.FileName);

            var extractedData = await _labUploadService.ExtractLabValuesAsync(file);
            _logger.LogInformation("Raw AI Response: {Response}", extractedData);

            try
            {
                var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                using var doc = JsonDocument.Parse(extractedData);
                var root = doc.RootElement;

                if (root.TryGetProperty("lab_values", out var labValuesElement))
                {
                    _logger.LogInformation("Found lab_values in response");
                    
                    var labValuesDict = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(labValuesElement.GetRawText(), options);
                    
                    if (labValuesDict == null)
                    {
                        _logger.LogError("Failed to deserialize lab values");
                        return StatusCode(500, new { message = "Failed to parse lab values" });
                    }

                    // Build response DTO
                    var response = new LabUploadResponseDto
                    {
                        LabValues = new LabValuesDto
                        {
                            Creatinine = ExtractDecimal(labValuesDict, "creatinine"),
                            Egfr = ExtractDecimal(labValuesDict, "egfr"),
                            Bun = ExtractDecimal(labValuesDict, "bun"),
                            Potassium = ExtractDecimal(labValuesDict, "potassium"),
                            Hemoglobin = ExtractDecimal(labValuesDict, "hemoglobin"),
                            Albumin = ExtractDecimal(labValuesDict, "albumin")
                        }
                    };

                    _logger.LogInformation("Parsed Lab Values: Creatinine={Creatinine}, eGFR={eGFR}, BUN={BUN}, Potassium={Potassium}, Hemoglobin={Hemoglobin}, Albumin={Albumin}",
                        response.LabValues.Creatinine, response.LabValues.Egfr, response.LabValues.Bun,
                        response.LabValues.Potassium, response.LabValues.Hemoglobin, response.LabValues.Albumin);

                    return Ok(response);
                }
                else
                {
                    _logger.LogError("lab_values property not found in response");
                    return StatusCode(500, new { message = "Invalid response format from AI service" });
                }
            }
            catch (JsonException ex)
            {
                _logger.LogError(ex, "JSON parsing error: {Message}", ex.Message);
                return StatusCode(500, new { message = "Failed to parse response", error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to parse AI service response: {Message}", ex.Message);
                return StatusCode(500, new { message = "Failed to parse AI response", error = ex.Message });
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing lab report upload: {Message}", ex.Message);
            return StatusCode(500, new { message = "Failed to process lab report", error = ex.Message });
        }
    }

    private decimal? ExtractDecimal(Dictionary<string, JsonElement> dict, string key)
    {
        if (dict == null || !dict.ContainsKey(key))
            return null;

        var element = dict[key];
        
        try
        {
            if (element.ValueKind == JsonValueKind.Number)
            {
                return element.GetDecimal();
            }
            else if (element.ValueKind == JsonValueKind.String)
            {
                var str = element.GetString();
                if (decimal.TryParse(str, out var result))
                    return result;
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to extract decimal for key {Key}", key);
        }

        return null;
    }
}
