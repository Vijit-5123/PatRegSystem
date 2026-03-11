using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.DTOs.Applications;
using PatRegAPI.Models.Applications;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Services.Implementations
{
    public class ApplicationService : IApplicationService
    {
        private readonly ApplicationDbContext _context;

        public ApplicationService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ApplicationResponseDto>> GetAllAsync()
        {
            var applications = await _context.Applications
                .OrderByDescending(a => a.CreatedAt)
                .ToListAsync();

            return applications.Select(MapToDto);
        }

        public async Task<ApplicationResponseDto> CreateAsync(CreateApplicationDto dto)
        {
            var application = new UserApplication
            {
                Id = Guid.NewGuid(),
                FullName = dto.FullName,
                Email = dto.Email,
                Phone = dto.Phone,
                RoleRequested = dto.RoleRequested,
                LicenseNumber = dto.LicenseNumber,
                YearsOfExperience = dto.YearsOfExperience,
                Organization = dto.Organization,
                Motivation = dto.Motivation,
                Status = ApplicationStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            _context.Applications.Add(application);
            await _context.SaveChangesAsync();

            return MapToDto(application);
        }

        public async Task<bool> ApproveAsync(Guid id)
        {
            return await UpdateStatusAsync(id, ApplicationStatus.Approved);
        }

        public async Task<bool> RejectAsync(Guid id)
        {
            return await UpdateStatusAsync(id, ApplicationStatus.Rejected);
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var application = await _context.Applications.FindAsync(id);

            if (application == null)
                return false;

            _context.Applications.Remove(application);
            await _context.SaveChangesAsync();
            return true;
        }

        private async Task<bool> UpdateStatusAsync(Guid id, ApplicationStatus status)
        {
            var application = await _context.Applications.FindAsync(id);

            if (application == null)
                return false;

            application.Status = status;
            await _context.SaveChangesAsync();
            return true;
        }

        private static ApplicationResponseDto MapToDto(UserApplication application)
        {
            return new ApplicationResponseDto
            {
                Id = application.Id,
                FullName = application.FullName,
                Email = application.Email,
                Phone = application.Phone,
                RoleRequested = application.RoleRequested,
                LicenseNumber = application.LicenseNumber,
                YearsOfExperience = application.YearsOfExperience,
                Organization = application.Organization,
                Motivation = application.Motivation,
                Status = application.Status,
                CreatedAt = application.CreatedAt
            };
        }
    }
}
