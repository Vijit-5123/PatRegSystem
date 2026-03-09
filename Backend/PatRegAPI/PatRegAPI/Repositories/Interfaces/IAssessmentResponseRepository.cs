using PatRegAPI.Models;

namespace PatRegAPI.Repositories.Interfaces
{
    public interface IAssessmentResponseRepository
    {
        Task<List<AssessmentResponse>> GetByAssessmentIdAsync(int assessmentId);
        Task BulkInsertAsync(List<AssessmentResponse> responses);
        Task DeleteByAssessmentIdAsync(int assessmentId);
    }
}
