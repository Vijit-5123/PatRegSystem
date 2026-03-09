using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.Models;
using PatRegAPI.Models.Enums;
using PatRegAPI.Repositories.Interfaces;
using PatRegAPI.Services.Interfaces;
using System.Security.Claims;

namespace PatRegAPI.Services.Implementations
{
    public class KidneyProfileService : IKidneyProfileService
    {
        private readonly IKidneyProfileRepository _repository;
        private readonly IPatientRepository _patientRepository;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public KidneyProfileService(
            IKidneyProfileRepository repository,
            IPatientRepository patientRepository,
            IHttpContextAccessor httpContextAccessor)
        {
            _repository = repository;
            _patientRepository = patientRepository;
            _httpContextAccessor = httpContextAccessor;
        }

        private async Task ValidatePatientAccessAsync(int patientId)
        {
            var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userRole = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);

            if (userRole == AppRoles.Doctor)
            {
                var patient = await _patientRepository.GetByIdAsync(patientId);
                if (patient == null || patient.PrimaryNephrologistId != userId)
                {
                    throw new UnauthorizedAccessException("Doctor attempted access to patient not assigned to them");
                }
            }
        }

        public async Task<KidneyProfileResponseDto> CreateAsync(CreateKidneyProfileDto dto)
        {
            await ValidatePatientAccessAsync(dto.PatientId);

            // Validate Patient exists
            var patient = await _patientRepository.GetByIdAsync(dto.PatientId);
            if (patient == null)
                throw new KeyNotFoundException($"Patient with ID {dto.PatientId} not found.");

            // Enforce 1 profile per patient
            var existingProfile = await _repository.GetByPatientIdAsync(dto.PatientId);
            if (existingProfile != null)
                throw new ArgumentException($"Patient {dto.PatientId} already has a kidney profile.");

            // Validate DialysisType and DialysisStartDate relationship
            if (dto.DialysisType != DialysisType.None && dto.DialysisStartDate == null)
                throw new ArgumentException("DialysisStartDate is required when DialysisType is not None.");

            if (dto.DialysisType == DialysisType.None && dto.DialysisStartDate != null)
                throw new ArgumentException("DialysisStartDate must be null when DialysisType is None.");

            var profile = new KidneyProfile
            {
                PatientId = dto.PatientId,
                CKDStage = dto.CKDStage,
                DialysisType = dto.DialysisType,
                DialysisStartDate = dto.DialysisStartDate,
                PrimaryDiagnosis = dto.PrimaryDiagnosis,
                Notes = dto.Notes
            };

            await _repository.CreateAsync(profile);

            return MapToResponse(profile);
        }

        public async Task<KidneyProfileResponseDto?> GetByPatientIdAsync(int patientId)
        {
            await ValidatePatientAccessAsync(patientId);

            var profile = await _repository.GetByPatientIdAsync(patientId);
            if (profile == null) return null;

            return MapToResponse(profile);
        }

        public async Task<bool> UpdateAsync(int id, UpdateKidneyProfileDto dto)
        {
            var profile = await _repository.GetByIdAsync(id);
            if (profile == null) return false;

            await ValidatePatientAccessAsync(profile.PatientId);

            // Validate DialysisType and DialysisStartDate relationship
            if (dto.DialysisType != DialysisType.None && dto.DialysisStartDate == null)
                throw new ArgumentException("DialysisStartDate is required when DialysisType is not None.");

            if (dto.DialysisType == DialysisType.None && dto.DialysisStartDate != null)
                throw new ArgumentException("DialysisStartDate must be null when DialysisType is None.");

            profile.CKDStage = dto.CKDStage;
            profile.DialysisType = dto.DialysisType;
            profile.DialysisStartDate = dto.DialysisStartDate;
            profile.PrimaryDiagnosis = dto.PrimaryDiagnosis;
            profile.Notes = dto.Notes;

            await _repository.UpdateAsync(profile);
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var profile = await _repository.GetByIdAsync(id);
            if (profile == null) return false;

            await ValidatePatientAccessAsync(profile.PatientId);

            await _repository.DeleteAsync(profile);
            return true;
        }

        private KidneyProfileResponseDto MapToResponse(KidneyProfile profile)
        {
            return new KidneyProfileResponseDto
            {
                Id = profile.Id,
                PatientId = profile.PatientId,
                CKDStage = profile.CKDStage,
                DialysisType = profile.DialysisType,
                DialysisStartDate = profile.DialysisStartDate,
                PrimaryDiagnosis = profile.PrimaryDiagnosis,
                Notes = profile.Notes
            };
        }
    }
}
