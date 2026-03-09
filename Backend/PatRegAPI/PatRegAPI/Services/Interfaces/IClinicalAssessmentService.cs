using PatRegAPI.DTOs;
using PatRegAPI.DTOs.AssessmentResponse;

namespace PatRegAPI.Services.Interfaces
{
    public interface IClinicalAssessmentService
    {
        Task<ClinicalAssessmentResponseDto> CreateAsync(CreateClinicalAssessmentDto dto, string userId);
        Task<ClinicalAssessmentResponseDto> GetByIdAsync(int id);
        Task<bool> SubmitAsync(int id, string userId);
        Task<bool> ReviewAsync(int id, string adminUserId);
        Task<List<ClinicalAssessmentResponseDto>> GetByPatientAsync(int patientId);
        Task SubmitResponsesAsync(int assessmentId, List<ResponseDto> responses, string doctorUserId);
    }
}
