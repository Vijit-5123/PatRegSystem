using Microsoft.Extensions.Logging;
using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;
using PatRegAPI.Services.Interfaces;
using System.Security.Claims;

namespace PatRegAPI.Services.Implementations
{
    public class LabResultService : ILabResultService
    {
        private readonly ILabResultRepository _repository;
        private readonly IPatientRepository _patientRepository;
        private readonly IKidneyProfileRepository _kidneyProfileRepository;
        private readonly ILogger<LabResultService> _logger;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public LabResultService(
            ILabResultRepository repository,
            IPatientRepository patientRepository,
            IKidneyProfileRepository kidneyProfileRepository,
            ILogger<LabResultService> logger,
            IHttpContextAccessor httpContextAccessor)
        {
            _repository = repository;
            _patientRepository = patientRepository;
            _kidneyProfileRepository = kidneyProfileRepository;
            _logger = logger;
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

        public async Task<LabResultResponseDto> CreateAsync(CreateLabResultDto dto, string loggedInUserId)
        {
            await ValidatePatientAccessAsync(dto.PatientId);

            // Validate Patient exists
            var patient = await _patientRepository.GetByIdAsync(dto.PatientId);
            if (patient == null)
                throw new KeyNotFoundException($"Patient with ID {dto.PatientId} not found.");

            // Validate TestDate not in future
            if (dto.TestDate > DateTime.UtcNow)
                throw new ArgumentException("Test date cannot be in the future.");

            var labResult = new LabResult
            {
                PatientId = dto.PatientId,
                TestDate = dto.TestDate,
                Creatinine = dto.Creatinine,
                GFR = dto.GFR,
                BUN = dto.BUN,
                Potassium = dto.Potassium,
                Hemoglobin = dto.Hemoglobin,
                Albumin = dto.Albumin,
                AddedByUserId = loggedInUserId
            };

            await _repository.CreateAsync(labResult);

            // Optional: Log warning if GFR < 15 and CKD Stage < 5
            var kidneyProfile = await _kidneyProfileRepository.GetByPatientIdAsync(dto.PatientId);
            if (kidneyProfile != null && dto.GFR < 15 && kidneyProfile.CKDStage < Models.Enums.CKDStage.Stage5)
            {
                _logger.LogWarning(
                    "Patient {PatientId} has GFR {GFR} but CKD Stage is {CKDStage}. Consider updating stage.",
                    dto.PatientId, dto.GFR, kidneyProfile.CKDStage);
            }

            return MapToResponse(labResult);
        }

        public async Task<List<LabResultResponseDto>> GetByPatientIdAsync(int patientId)
        {
            await ValidatePatientAccessAsync(patientId);

            var labResults = await _repository.GetByPatientIdAsync(patientId);
            return labResults.Select(MapToResponse).ToList();
        }

        public async Task<bool> UpdateAsync(int id, UpdateLabResultDto dto)
        {
            var labResult = await _repository.GetByIdAsync(id);
            if (labResult == null) return false;

            await ValidatePatientAccessAsync(labResult.PatientId);

            // Validate TestDate not in future
            if (dto.TestDate > DateTime.UtcNow)
                throw new ArgumentException("Test date cannot be in the future.");

            labResult.TestDate = dto.TestDate;
            labResult.Creatinine = dto.Creatinine;
            labResult.GFR = dto.GFR;
            labResult.BUN = dto.BUN;
            labResult.Potassium = dto.Potassium;
            labResult.Hemoglobin = dto.Hemoglobin;
            labResult.Albumin = dto.Albumin;

            await _repository.UpdateAsync(labResult);
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var labResult = await _repository.GetByIdAsync(id);
            if (labResult == null) return false;

            await ValidatePatientAccessAsync(labResult.PatientId);

            await _repository.DeleteAsync(labResult);
            return true;
        }

        private LabResultResponseDto MapToResponse(LabResult lab)
        {
            return new LabResultResponseDto
            {
                Id = lab.Id,
                PatientId = lab.PatientId,
                TestDate = lab.TestDate,
                Creatinine = lab.Creatinine,
                GFR = lab.GFR,
                BUN = lab.BUN,
                Potassium = lab.Potassium,
                Hemoglobin = lab.Hemoglobin,
                Albumin = lab.Albumin,
                AddedByUserId = lab.AddedByUserId
            };
        }
    }
}
