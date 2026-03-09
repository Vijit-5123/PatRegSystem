using PatRegAPI.DTOs.Insurance;

namespace PatRegAPI.Services.Interfaces
{
    public interface IInsuranceService
    {
        Task<IEnumerable<InsuranceResponseDto>> GetByPatientIdAsync(int patientId);
        Task<InsuranceResponseDto?> GetByIdAsync(int id);
        Task<InsuranceResponseDto> CreateAsync(CreateInsuranceDto dto);
        Task<bool> UpdateAsync(int id, UpdateInsuranceDto dto);
        Task<bool> DeleteAsync(int id);
        Task<bool> SetPrimaryAsync(int id);
    }
}
