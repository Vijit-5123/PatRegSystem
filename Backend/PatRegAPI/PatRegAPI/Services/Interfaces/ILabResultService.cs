using PatRegAPI.DTOs;

namespace PatRegAPI.Services.Interfaces
{
    public interface ILabResultService
    {
        Task<LabResultResponseDto> CreateAsync(CreateLabResultDto dto, string loggedInUserId);
        Task<List<LabResultResponseDto>> GetByPatientIdAsync(int patientId);
        Task<bool> UpdateAsync(int id, UpdateLabResultDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
