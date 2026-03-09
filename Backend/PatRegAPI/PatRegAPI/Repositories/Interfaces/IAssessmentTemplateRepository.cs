using PatRegAPI.Models;

namespace PatRegAPI.Repositories.Interfaces
{
    public interface IAssessmentTemplateRepository
    {
        Task<List<AssessmentTemplate>> GetAllAsync();
        Task<AssessmentTemplate?> GetByIdAsync(int id);
        Task<AssessmentTemplate?> GetByNameAsync(string name);
        Task<bool> IsUsedByClinicalAssessmentAsync(int templateId);
        Task<AssessmentTemplate> CreateAsync(AssessmentTemplate template);
        Task<AssessmentTemplate> UpdateAsync(AssessmentTemplate template);
    }
}
