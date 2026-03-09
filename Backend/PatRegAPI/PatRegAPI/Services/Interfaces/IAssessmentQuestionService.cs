using PatRegAPI.DTOs.AssessmentQuestion;

namespace PatRegAPI.Services.Interfaces
{
    public interface IAssessmentQuestionService
    {
        Task<QuestionResponseDto> CreateAsync(CreateAssessmentQuestionDto dto);
        Task<List<QuestionResponseDto>> GetByTemplateIdAsync(int templateId);
        Task<QuestionResponseDto> GetByIdAsync(int id);
        Task DeleteAsync(int id);
    }
}
