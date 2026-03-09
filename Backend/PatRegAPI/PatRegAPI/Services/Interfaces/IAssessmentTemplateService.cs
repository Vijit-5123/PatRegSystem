using PatRegAPI.DTOs.AssessmentTemplate;

namespace PatRegAPI.Services.Interfaces
{
    public interface IAssessmentTemplateService
    {
        Task<AssessmentTemplateResponseDto> CreateAsync(CreateAssessmentTemplateDto dto, string adminUserId);
        Task<List<AssessmentTemplateResponseDto>> GetAllAsync();
        Task<AssessmentTemplateResponseDto> GetByIdAsync(int id);
        Task DeactivateAsync(int id);
    }
}
