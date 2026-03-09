using PatRegAPI.DTOs.Applications;
using PatRegAPI.Models.Applications;
using PatRegAPI.Services.Interfaces;
using System.Text.Json;

namespace PatRegAPI.Services.Implementations
{
    public class ApplicationService : IApplicationService
    {
        private readonly string _filePath;
        private static readonly SemaphoreSlim _fileLock = new(1, 1);
        private readonly JsonSerializerOptions _jsonOptions;

        public ApplicationService(IWebHostEnvironment env)
        {
            _filePath = Path.Combine(env.ContentRootPath, "Storage", "applications.json");
            _jsonOptions = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
                WriteIndented = true
            };
        }

        public async Task<IEnumerable<ApplicationResponseDto>> GetAllAsync()
        {
            var applications = await ReadApplicationsAsync();
            return applications.Select(MapToDto).OrderByDescending(a => a.CreatedAt);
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

            await _fileLock.WaitAsync();
            try
            {
                var applications = await ReadApplicationsAsync();
                applications.Add(application);
                await WriteApplicationsAsync(applications);
            }
            finally
            {
                _fileLock.Release();
            }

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
            await _fileLock.WaitAsync();
            try
            {
                var applications = await ReadApplicationsAsync();
                var application = applications.FirstOrDefault(a => a.Id == id);

                if (application == null)
                    return false;

                applications.Remove(application);
                await WriteApplicationsAsync(applications);
                return true;
            }
            finally
            {
                _fileLock.Release();
            }
        }

        private async Task<bool> UpdateStatusAsync(Guid id, ApplicationStatus status)
        {
            await _fileLock.WaitAsync();
            try
            {
                var applications = await ReadApplicationsAsync();
                var application = applications.FirstOrDefault(a => a.Id == id);

                if (application == null)
                    return false;

                application.Status = status;
                await WriteApplicationsAsync(applications);
                return true;
            }
            finally
            {
                _fileLock.Release();
            }
        }

        private async Task<List<UserApplication>> ReadApplicationsAsync()
        {
            if (!File.Exists(_filePath))
                return new List<UserApplication>();

            var json = await File.ReadAllTextAsync(_filePath);
            
            if (string.IsNullOrWhiteSpace(json))
                return new List<UserApplication>();

            return JsonSerializer.Deserialize<List<UserApplication>>(json, _jsonOptions) 
                   ?? new List<UserApplication>();
        }

        private async Task WriteApplicationsAsync(List<UserApplication> applications)
        {
            var json = JsonSerializer.Serialize(applications, _jsonOptions);
            await File.WriteAllTextAsync(_filePath, json);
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
