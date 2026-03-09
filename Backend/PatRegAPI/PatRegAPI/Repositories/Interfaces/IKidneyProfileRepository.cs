using PatRegAPI.Models;

namespace PatRegAPI.Repositories.Interfaces
{
    public interface IKidneyProfileRepository
    {
        Task<KidneyProfile?> GetByPatientIdAsync(int patientId);
        Task<KidneyProfile?> GetByIdAsync(int id);
        Task<IEnumerable<KidneyProfile>> GetAllAsync();
        Task CreateAsync(KidneyProfile profile);
        Task UpdateAsync(KidneyProfile profile);
        Task DeleteAsync(KidneyProfile profile);
    }
}
