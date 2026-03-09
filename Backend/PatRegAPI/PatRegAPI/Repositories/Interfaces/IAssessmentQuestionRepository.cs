using PatRegAPI.Models;

namespace PatRegAPI.Repositories.Interfaces
{
    public interface IAssessmentQuestionRepository
    {
        Task<List<AssessmentQuestion>> GetByTemplateIdAsync(int templateId);
        Task<AssessmentQuestion?> GetByIdAsync(int id);
        Task<bool> DisplayOrderExistsAsync(int templateId, int displayOrder, int? excludeQuestionId = null);
        Task<AssessmentQuestion> CreateAsync(AssessmentQuestion question);
        Task<AssessmentQuestion> UpdateAsync(AssessmentQuestion question);
        Task DeleteAsync(AssessmentQuestion question);
    }
}
