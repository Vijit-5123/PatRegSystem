using PatRegAPI.Models;

namespace PatRegAPI.Repositories.Interfaces
{
    public interface IPatientRepository
    {
        Task<Patient> CreateAsync(Patient patient);

        Task<Patient?> GetByIdAsync(int id);

        Task<Patient?> GetByMRNAsync(string mrn);

        Task<IEnumerable<Patient>> GetAllAsync();

        Task<IEnumerable<Patient>> GetPatientListAsync();

        Task UpdateAsync(Patient patient);

        Task DeleteAsync(Patient patient);

        Task<bool> ExistsAsync(int id);
    }
}
