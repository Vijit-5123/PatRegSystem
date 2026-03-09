using Microsoft.AspNetCore.Identity;
using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;
using PatRegAPI.Services.Interfaces;
using System.Security.Claims;

namespace PatRegAPI.Services.Implementations
{
    public class PatientService : IPatientService
    {
        private readonly IPatientRepository _repository;
        private readonly UserManager<Models.Identity.ApplicationUser> _userManager;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IKidneyProfileRepository _kidneyProfileRepository;

        public PatientService(
            IPatientRepository repository,
            UserManager<Models.Identity.ApplicationUser> userManager,
            IHttpContextAccessor httpContextAccessor,
            IKidneyProfileRepository kidneyProfileRepository)
        {
            _repository = repository;
            _userManager = userManager;
            _httpContextAccessor = httpContextAccessor;
            _kidneyProfileRepository = kidneyProfileRepository;
        }

        // --------------------------------------------------
        // HELPER: Generate MRN
        // --------------------------------------------------
        private string GenerateMRN()
        {
            var year = DateTime.UtcNow.Year;
            var guidSegment = Guid.NewGuid().ToString("N").Substring(0, 6).ToUpper();
            return $"IKC-{year}-{guidSegment}";
        }

        // --------------------------------------------------
        // CREATE (Full Create with Optional Fields)
        // --------------------------------------------------
        public async Task<PatientResponseDto> CreateAsync(CreatePatientDto dto)
        {
            // Get logged-in user ID from JWT
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
                throw new UnauthorizedAccessException("User not authenticated.");

            // Validate PrimaryNephrologistId exists and is a Doctor
            var doctor = await _userManager.FindByIdAsync(dto.PrimaryNephrologistId);
            if (doctor == null)
                throw new ArgumentException("Primary Nephrologist not found.");

            var roles = await _userManager.GetRolesAsync(doctor);
            if (!roles.Contains(AppRoles.Doctor))
                throw new ArgumentException("Primary Nephrologist must be a Doctor.");

            var patient = new Patient
            {
                // Auto-generated MRN
                MRN = GenerateMRN(),
                
                // Required
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                DateOfBirth = dto.DateOfBirth,
                Gender = dto.Gender,
                Race = dto.Race,
                MobilePhone = dto.MobilePhone,
                Email = dto.Email,
                StreetAddress = dto.StreetAddress,
                City = dto.City,
                State = dto.State.ToUpper(),
                ZipCode = dto.ZipCode,
                PrimaryNephrologistId = dto.PrimaryNephrologistId,

                // Optional
                MiddleName = dto.MiddleName,
                SSN = dto.SSN,
                MaritalStatus = dto.MaritalStatus,
                HomePhone = dto.HomePhone,
                EmergencyContactName = dto.EmergencyContactName,
                EmergencyContactRelationship = dto.EmergencyContactRelationship,
                EmergencyContactPhone = dto.EmergencyContactPhone,

                // Audit
                CreatedByUserId = userId,
                CreatedAt = DateTime.UtcNow,
                IsDeleted = false
            };

            var created = await _repository.CreateAsync(patient);

            return MapToResponse(created);
        }

        // --------------------------------------------------
        // GET ALL
        // --------------------------------------------------
        public async Task<IEnumerable<PatientListDto>> GetAllAsync()
        {
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);

            var patients = await _repository.GetAllAsync();

            // Filter by role
            if (userRole == AppRoles.Doctor)
            {
                patients = patients.Where(p => p.PrimaryNephrologistId == userId);
            }

            return patients.Select(p => new PatientListDto
            {
                Id = p.Id,
                MRN = p.MRN,
                FirstName = p.FirstName,
                LastName = p.LastName,
                DateOfBirth = p.DateOfBirth,
                Gender = p.Gender,
                MobilePhone = p.MobilePhone,
                City = p.City,
                State = p.State
            });
        }

        // --------------------------------------------------
        // GET PATIENT LIST
        // --------------------------------------------------
        public async Task<IEnumerable<PatientListDto>> GetPatientListAsync()
        {
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);

            var patients = await _repository.GetPatientListAsync();

            // Filter by role
            if (userRole == AppRoles.Doctor)
            {
                patients = patients.Where(p => p.PrimaryNephrologistId == userId);
            }

            return patients.Select(p => new PatientListDto
            {
                Id = p.Id,
                MRN = p.MRN,
                FirstName = p.FirstName,
                LastName = p.LastName,
                DateOfBirth = p.DateOfBirth,
                Gender = p.Gender,
                MobilePhone = p.MobilePhone,
                City = p.City,
                State = p.State
            });
        }

        // --------------------------------------------------
        // GET BY ID
        // --------------------------------------------------
        public async Task<PatientResponseDto?> GetByIdAsync(int id)
        {
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);

            var patient = await _repository.GetByIdAsync(id);
            if (patient == null) return null;

            // Access control for doctors
            if (userRole == AppRoles.Doctor && patient.PrimaryNephrologistId != userId)
            {
                throw new UnauthorizedAccessException("Doctor attempted access to patient not assigned to them");
            }

            return MapToResponse(patient);
        }

        // --------------------------------------------------
        // UPDATE
        // --------------------------------------------------
        public async Task<bool> UpdateAsync(int id, UpdatePatientDto dto)
        {
            var patient = await _repository.GetByIdAsync(id);
            if (patient == null) return false;

            // Validate PrimaryNephrologistId exists and is a Doctor
            var doctor = await _userManager.FindByIdAsync(dto.PrimaryNephrologistId);
            if (doctor == null)
                throw new ArgumentException("Primary Nephrologist not found.");

            var roles = await _userManager.GetRolesAsync(doctor);
            if (!roles.Contains(AppRoles.Doctor))
                throw new ArgumentException("Primary Nephrologist must be a Doctor.");

            patient.FirstName = dto.FirstName;
            patient.LastName = dto.LastName;
            patient.MiddleName = dto.MiddleName;
            patient.DateOfBirth = dto.DateOfBirth;
            patient.Gender = dto.Gender;
            patient.Race = dto.Race;
            patient.MobilePhone = dto.MobilePhone;
            patient.Email = dto.Email;
            patient.StreetAddress = dto.StreetAddress;
            patient.City = dto.City;
            patient.State = dto.State.ToUpper();
            patient.ZipCode = dto.ZipCode;
            patient.PrimaryNephrologistId = dto.PrimaryNephrologistId;

            patient.SSN = dto.SSN;
            patient.MaritalStatus = dto.MaritalStatus;
            patient.HomePhone = dto.HomePhone;
            patient.EmergencyContactName = dto.EmergencyContactName;
            patient.EmergencyContactRelationship = dto.EmergencyContactRelationship;
            patient.EmergencyContactPhone = dto.EmergencyContactPhone;

            patient.UpdatedAt = DateTime.UtcNow;

            await _repository.UpdateAsync(patient);
            return true;
        }

        // --------------------------------------------------
        // DELETE
        // --------------------------------------------------
        public async Task<bool> DeleteAsync(int id)
        {
            var patient = await _repository.GetByIdAsync(id);
            if (patient == null) return false;

            await _repository.DeleteAsync(patient);
            return true;
        }

        // --------------------------------------------------
        // DASHBOARD STATISTICS
        // --------------------------------------------------
        public async Task<DashboardStatisticsDto> GetDashboardStatisticsAsync()
        {
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);

            var allPatients = await _repository.GetAllAsync();

            // Filter by role
            if (userRole == AppRoles.Doctor)
            {
                allPatients = allPatients.Where(p => p.PrimaryNephrologistId == userId);
            }

            var sevenDaysAgo = DateTime.UtcNow.AddDays(-7);
            var today = DateTime.UtcNow;

            var stats = new DashboardStatisticsDto
            {
                TotalPatients = allPatients.Count(),
                ActivePatients = allPatients.Count(p => !p.IsDeleted),
                RecentPatients = allPatients.Count(p => p.CreatedAt >= sevenDaysAgo),
                GenderDistribution = new GenderDistributionDto
                {
                    Male = allPatients.Count(p => p.Gender == Models.Enums.Gender.Male),
                    Female = allPatients.Count(p => p.Gender == Models.Enums.Gender.Female),
                    Other = allPatients.Count(p => p.Gender == Models.Enums.Gender.Other)
                },
                AgeGroups = new AgeGroupsDto()
            };

            foreach (var patient in allPatients)
            {
                var age = today.Year - patient.DateOfBirth.Year;
                if (patient.DateOfBirth.Date > today.AddYears(-age)) age--;

                if (age <= 18) stats.AgeGroups.Age0To18++;
                else if (age <= 35) stats.AgeGroups.Age19To35++;
                else if (age <= 60) stats.AgeGroups.Age36To60++;
                else stats.AgeGroups.Age60Plus++;
            }

            // CKD Stage Distribution
            var allKidneyProfiles = await _kidneyProfileRepository.GetAllAsync();
            var patientIds = allPatients.Select(p => p.Id).ToHashSet();
            var filteredProfiles = allKidneyProfiles.Where(k => patientIds.Contains(k.PatientId));

            stats.CKDStageDistribution = new CKDStageDistributionDto
            {
                Stage1 = filteredProfiles.Count(k => k.CKDStage == Models.Enums.CKDStage.Stage1),
                Stage2 = filteredProfiles.Count(k => k.CKDStage == Models.Enums.CKDStage.Stage2),
                Stage3 = filteredProfiles.Count(k => k.CKDStage == Models.Enums.CKDStage.Stage3),
                Stage4 = filteredProfiles.Count(k => k.CKDStage == Models.Enums.CKDStage.Stage4),
                Stage5 = filteredProfiles.Count(k => k.CKDStage == Models.Enums.CKDStage.Stage5)
            };

            return stats;
        }

        // --------------------------------------------------
        // MAPPER
        // --------------------------------------------------
        private PatientResponseDto MapToResponse(Patient p)
        {
            return new PatientResponseDto
            {
                Id = p.Id,
                MRN = p.MRN,
                FirstName = p.FirstName,
                MiddleName = p.MiddleName,
                LastName = p.LastName,
                DateOfBirth = p.DateOfBirth,
                Gender = p.Gender,
                MobilePhone = p.MobilePhone,
                HomePhone = p.HomePhone,
                Email = p.Email,
                StreetAddress = p.StreetAddress,
                City = p.City,
                State = p.State,
                ZipCode = p.ZipCode,
                MaritalStatus = p.MaritalStatus,
                EmergencyContactName = p.EmergencyContactName,
                EmergencyContactRelationship = p.EmergencyContactRelationship,
                EmergencyContactPhone = p.EmergencyContactPhone,
                CreatedAt = p.CreatedAt,
                UpdatedAt = p.UpdatedAt,
                IsDeleted = p.IsDeleted
            };
        }
    }
}
