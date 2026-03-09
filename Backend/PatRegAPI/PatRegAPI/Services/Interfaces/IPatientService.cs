using PatRegAPI.DTOs;

namespace PatRegAPI.Services.Interfaces
{
    public interface IPatientService
    {
        Task<PatientResponseDto> CreateAsync(CreatePatientDto dto);

        Task<IEnumerable<PatientListDto>> GetAllAsync();

        Task<IEnumerable<PatientListDto>> GetPatientListAsync();

        Task<PatientResponseDto?> GetByIdAsync(int id);

        Task<bool> UpdateAsync(int id, UpdatePatientDto dto);

        Task<bool> DeleteAsync(int id);

        Task<DashboardStatisticsDto> GetDashboardStatisticsAsync();
    }
}
