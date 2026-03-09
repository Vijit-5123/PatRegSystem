using PatRegAPI.Models;

namespace PatRegAPI.Repositories.Interfaces
{
    public interface IInsuranceRepository
    {
        Task<IEnumerable<Insurance>> GetByPatientIdAsync(int patientId);
        Task<Insurance?> GetByIdAsync(int id);
        Task<Insurance?> GetPrimaryInsuranceAsync(int patientId);
        Task<Insurance> CreateAsync(Insurance insurance);
        Task UpdateAsync(Insurance insurance);
        Task DeleteAsync(Insurance insurance);
    }
}
