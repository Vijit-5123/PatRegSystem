using PatRegAPI.Constants;
using PatRegAPI.DTOs.Insurance;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;
using PatRegAPI.Services.Interfaces;
using System.Security.Claims;

namespace PatRegAPI.Services.Implementations
{
    public class InsuranceService : IInsuranceService
    {
        private readonly IInsuranceRepository _insuranceRepository;
        private readonly IPatientRepository _patientRepository;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public InsuranceService(
            IInsuranceRepository insuranceRepository,
            IPatientRepository patientRepository,
            IHttpContextAccessor httpContextAccessor)
        {
            _insuranceRepository = insuranceRepository;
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

        public async Task<IEnumerable<InsuranceResponseDto>> GetByPatientIdAsync(int patientId)
        {
            await ValidatePatientAccessAsync(patientId);

            var insurances = await _insuranceRepository.GetByPatientIdAsync(patientId);
            return insurances.Select(MapToResponse);
        }

        public async Task<InsuranceResponseDto?> GetByIdAsync(int id)
        {
            var insurance = await _insuranceRepository.GetByIdAsync(id);
            if (insurance == null) return null;

            await ValidatePatientAccessAsync(insurance.PatientId);

            return MapToResponse(insurance);
        }

        public async Task<InsuranceResponseDto> CreateAsync(CreateInsuranceDto dto)
        {
            await ValidatePatientAccessAsync(dto.PatientId);

            // Validate patient exists
            var patient = await _patientRepository.GetByIdAsync(dto.PatientId);
            if (patient == null)
                throw new ArgumentException($"Patient with ID {dto.PatientId} not found.");

            // Validate date range
            if (dto.EffectiveDate.HasValue && dto.ExpiryDate.HasValue)
            {
                if (dto.EffectiveDate >= dto.ExpiryDate)
                    throw new ArgumentException("Effective date must be before expiry date.");
            }

            // If setting as primary, unset existing primary
            if (dto.IsPrimary)
            {
                var existingPrimary = await _insuranceRepository.GetPrimaryInsuranceAsync(dto.PatientId);
                if (existingPrimary != null)
                {
                    existingPrimary.IsPrimary = false;
                    await _insuranceRepository.UpdateAsync(existingPrimary);
                }
            }

            var insurance = new Insurance
            {
                PatientId = dto.PatientId,
                ProviderName = dto.ProviderName,
                PolicyNumber = dto.PolicyNumber,
                GroupNumber = dto.GroupNumber,
                EffectiveDate = dto.EffectiveDate,
                ExpiryDate = dto.ExpiryDate,
                IsPrimary = dto.IsPrimary
            };

            var created = await _insuranceRepository.CreateAsync(insurance);
            return MapToResponse(created);
        }

        public async Task<bool> UpdateAsync(int id, UpdateInsuranceDto dto)
        {
            var insurance = await _insuranceRepository.GetByIdAsync(id);
            if (insurance == null)
                return false;

            await ValidatePatientAccessAsync(insurance.PatientId);

            // Validate date range
            if (dto.EffectiveDate.HasValue && dto.ExpiryDate.HasValue)
            {
                if (dto.EffectiveDate >= dto.ExpiryDate)
                    throw new ArgumentException("Effective date must be before expiry date.");
            }

            // If setting as primary, unset existing primary
            if (dto.IsPrimary && !insurance.IsPrimary)
            {
                var existingPrimary = await _insuranceRepository.GetPrimaryInsuranceAsync(insurance.PatientId);
                if (existingPrimary != null && existingPrimary.Id != id)
                {
                    existingPrimary.IsPrimary = false;
                    await _insuranceRepository.UpdateAsync(existingPrimary);
                }
            }

            insurance.ProviderName = dto.ProviderName;
            insurance.PolicyNumber = dto.PolicyNumber;
            insurance.GroupNumber = dto.GroupNumber;
            insurance.EffectiveDate = dto.EffectiveDate;
            insurance.ExpiryDate = dto.ExpiryDate;
            insurance.IsPrimary = dto.IsPrimary;

            await _insuranceRepository.UpdateAsync(insurance);
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var insurance = await _insuranceRepository.GetByIdAsync(id);
            if (insurance == null)
                return false;

            await ValidatePatientAccessAsync(insurance.PatientId);

            await _insuranceRepository.DeleteAsync(insurance);
            return true;
        }

        public async Task<bool> SetPrimaryAsync(int id)
        {
            var insurance = await _insuranceRepository.GetByIdAsync(id);
            if (insurance == null)
                return false;

            await ValidatePatientAccessAsync(insurance.PatientId);

            // Unset existing primary
            var existingPrimary = await _insuranceRepository.GetPrimaryInsuranceAsync(insurance.PatientId);
            if (existingPrimary != null && existingPrimary.Id != id)
            {
                existingPrimary.IsPrimary = false;
                await _insuranceRepository.UpdateAsync(existingPrimary);
            }

            // Set new primary
            insurance.IsPrimary = true;
            await _insuranceRepository.UpdateAsync(insurance);
            return true;
        }

        private InsuranceResponseDto MapToResponse(Insurance insurance)
        {
            return new InsuranceResponseDto
            {
                Id = insurance.Id,
                PatientId = insurance.PatientId,
                ProviderName = insurance.ProviderName,
                PolicyNumber = insurance.PolicyNumber,
                GroupNumber = insurance.GroupNumber,
                EffectiveDate = insurance.EffectiveDate,
                ExpiryDate = insurance.ExpiryDate,
                IsPrimary = insurance.IsPrimary
            };
        }
    }
}
