using PatRegAPI.Models;

namespace PatRegAPI.Repositories.Interfaces
{
    public interface IClinicalAssessmentRepository
    {
        Task<ClinicalAssessment?> GetByIdAsync(int id);
        Task<List<ClinicalAssessment>> GetByPatientIdAsync(int patientId);
        Task CreateAsync(ClinicalAssessment entity);
        Task UpdateAsync(ClinicalAssessment entity);
    }
}
