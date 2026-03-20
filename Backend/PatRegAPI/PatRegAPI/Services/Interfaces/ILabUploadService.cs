namespace PatRegAPI.Services.Interfaces;

public interface ILabUploadService
{
    Task<string> ExtractLabValuesAsync(IFormFile file);
}
