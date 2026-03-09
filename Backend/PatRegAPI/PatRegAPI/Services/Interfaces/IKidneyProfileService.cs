using PatRegAPI.DTOs;

namespace PatRegAPI.Services.Interfaces
{
    public interface IKidneyProfileService
    {
        Task<KidneyProfileResponseDto> CreateAsync(CreateKidneyProfileDto dto);
        Task<KidneyProfileResponseDto?> GetByPatientIdAsync(int patientId);
        Task<bool> UpdateAsync(int id, UpdateKidneyProfileDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
