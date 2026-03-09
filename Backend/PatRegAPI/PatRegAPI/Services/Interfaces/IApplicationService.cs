using PatRegAPI.DTOs.Applications;

namespace PatRegAPI.Services.Interfaces
{
    public interface IApplicationService
    {
        Task<IEnumerable<ApplicationResponseDto>> GetAllAsync();
        Task<ApplicationResponseDto> CreateAsync(CreateApplicationDto dto);
        Task<bool> ApproveAsync(Guid id);
        Task<bool> RejectAsync(Guid id);
        Task<bool> DeleteAsync(Guid id);
    }
}
