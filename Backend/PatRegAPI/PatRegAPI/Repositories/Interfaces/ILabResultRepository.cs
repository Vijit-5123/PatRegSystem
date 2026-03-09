using PatRegAPI.Models;

namespace PatRegAPI.Repositories.Interfaces
{
    public interface ILabResultRepository
    {
        Task<List<LabResult>> GetByPatientIdAsync(int patientId);
        Task<LabResult?> GetByIdAsync(int id);
        Task CreateAsync(LabResult lab);
        Task UpdateAsync(LabResult lab);
        Task DeleteAsync(LabResult lab);
    }
}
