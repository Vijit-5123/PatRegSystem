using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.DTOs.AssessmentResponse;
using PatRegAPI.Models;
using PatRegAPI.Models.Enums;
using PatRegAPI.Repositories.Interfaces;
using PatRegAPI.Services.Interfaces;
using System.Security.Claims;

namespace PatRegAPI.Services.Implementations
{
    public class ClinicalAssessmentService : IClinicalAssessmentService
    {
        private readonly IClinicalAssessmentRepository _repository;
        private readonly IPatientRepository _patientRepository;
        private readonly IAssessmentTemplateRepository _templateRepository;
        private readonly IAssessmentQuestionRepository _questionRepository;
        private readonly IAssessmentResponseRepository _responseRepository;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public ClinicalAssessmentService(
            IClinicalAssessmentRepository repository,
            IPatientRepository patientRepository,
            IAssessmentTemplateRepository templateRepository,
            IAssessmentQuestionRepository questionRepository,
            IAssessmentResponseRepository responseRepository,
            IHttpContextAccessor httpContextAccessor)
        {
            _repository = repository;
            _patientRepository = patientRepository;
            _templateRepository = templateRepository;
            _questionRepository = questionRepository;
            _responseRepository = responseRepository;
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

        public async Task<ClinicalAssessmentResponseDto> CreateAsync(CreateClinicalAssessmentDto dto, string userId)
        {
            await ValidatePatientAccessAsync(dto.PatientId);

            // Validate Patient exists
            var patient = await _patientRepository.GetByIdAsync(dto.PatientId);
            if (patient == null)
                throw new KeyNotFoundException($"Patient with ID {dto.PatientId} not found.");

            // Note: Template validation could be added here if IAssessmentTemplateRepository exists

            var assessment = new ClinicalAssessment
            {
                PatientId = dto.PatientId,
                TemplateId = dto.TemplateId,
                CreatedByUserId = userId,
                Status = AssessmentStatus.Draft,
                CreatedAt = DateTime.UtcNow,
                Responses = new List<AssessmentResponse>()
            };

            await _repository.CreateAsync(assessment);

            // Reload with navigation properties
            var createdAssessment = await _repository.GetByIdAsync(assessment.Id);
            var assessmentWithNav = (await _repository.GetByPatientIdAsync(dto.PatientId))
                .FirstOrDefault(a => a.Id == assessment.Id);

            return MapToResponse(assessmentWithNav ?? assessment);
        }

        public async Task<ClinicalAssessmentResponseDto> GetByIdAsync(int id)
        {
            var assessment = await _repository.GetByIdAsync(id);
            if (assessment == null)
                throw new KeyNotFoundException($"Assessment with ID {id} not found.");

            await ValidatePatientAccessAsync(assessment.PatientId);

            return MapToResponse(assessment);
        }

        public async Task<bool> SubmitAsync(int id, string userId)
        {
            var assessment = await _repository.GetByIdAsync(id);
            if (assessment == null) return false;

            // Validate ownership
            if (assessment.CreatedByUserId != userId)
                throw new UnauthorizedAccessException("You can only submit your own assessments.");

            // Validate status
            if (assessment.Status != AssessmentStatus.Draft)
                throw new ArgumentException("Assessment has already been submitted.");

            // Validate required responses are present
            var templateQuestions = await _questionRepository.GetByTemplateIdAsync(assessment.TemplateId);
            var requiredQuestionIds = templateQuestions.Where(q => q.IsRequired).Select(q => q.Id).ToHashSet();
            var responses = await _responseRepository.GetByAssessmentIdAsync(id);
            var answeredQuestionIds = responses.Select(r => r.QuestionId).ToHashSet();
            var missingRequired = requiredQuestionIds.Except(answeredQuestionIds).ToList();

            if (missingRequired.Any())
                throw new InvalidOperationException($"Cannot submit: Missing required questions {string.Join(", ", missingRequired)}");

            assessment.Status = AssessmentStatus.Submitted;

            await _repository.UpdateAsync(assessment);
            return true;
        }

        public async Task<bool> ReviewAsync(int id, string adminUserId)
        {
            var assessment = await _repository.GetByIdAsync(id);
            if (assessment == null) return false;

            // Validate status
            if (assessment.Status != AssessmentStatus.Submitted)
                throw new ArgumentException("Assessment must be submitted before it can be reviewed.");

            assessment.Status = AssessmentStatus.Reviewed;
            assessment.ReviewedByUserId = adminUserId;
            assessment.ReviewedAt = DateTime.UtcNow;

            await _repository.UpdateAsync(assessment);
            return true;
        }

        public async Task<List<ClinicalAssessmentResponseDto>> GetByPatientAsync(int patientId)
        {
            await ValidatePatientAccessAsync(patientId);

            var assessments = await _repository.GetByPatientIdAsync(patientId);
            return assessments.Select(MapToResponse).ToList();
        }

        public async Task SubmitResponsesAsync(int assessmentId, List<ResponseDto> responses, string doctorUserId)
        {
            var assessment = await _repository.GetByIdAsync(assessmentId);
            if (assessment == null)
                throw new KeyNotFoundException($"Assessment with ID {assessmentId} not found.");

            if (assessment.Status != AssessmentStatus.Draft)
                throw new InvalidOperationException("Can only add responses to Draft assessments.");

            if (assessment.CreatedByUserId != doctorUserId)
                throw new UnauthorizedAccessException("You can only add responses to your own assessments.");

            var templateQuestions = await _questionRepository.GetByTemplateIdAsync(assessment.TemplateId);
            var requiredQuestionIds = templateQuestions.Where(q => q.IsRequired).Select(q => q.Id).ToHashSet();
            var templateQuestionIds = templateQuestions.Select(q => q.Id).ToHashSet();

            foreach (var response in responses)
            {
                if (!templateQuestionIds.Contains(response.QuestionId))
                    throw new ArgumentException($"Question {response.QuestionId} does not belong to template {assessment.TemplateId}.");
            }

            var answeredQuestionIds = responses.Select(r => r.QuestionId).ToHashSet();
            var missingRequired = requiredQuestionIds.Except(answeredQuestionIds).ToList();
            if (missingRequired.Any())
                throw new ArgumentException($"Missing required questions: {string.Join(", ", missingRequired)}");

            await _responseRepository.DeleteByAssessmentIdAsync(assessmentId);

            var responseEntities = responses.Select(r => new AssessmentResponse
            {
                ClinicalAssessmentId = assessmentId,
                QuestionId = r.QuestionId,
                AnswerValue = r.AnswerValue
            }).ToList();

            await _responseRepository.BulkInsertAsync(responseEntities);
        }

        private ClinicalAssessmentResponseDto MapToResponse(ClinicalAssessment assessment)
        {
            return new ClinicalAssessmentResponseDto
            {
                Id = assessment.Id,
                PatientId = assessment.PatientId,
                TemplateId = assessment.TemplateId,
                TemplateName = assessment.Template?.Name ?? "Unknown Template",
                Status = assessment.Status,
                CreatedAt = assessment.CreatedAt,
                ReviewedAt = assessment.ReviewedAt,
                CreatedBy = assessment.CreatedByUser?.Email ?? "Unknown",
                ReviewedBy = assessment.ReviewedByUserId != null ? "Admin" : null,
                Responses = assessment.Responses?.Select(r => new AssessmentResponseDto
                {
                    QuestionId = r.QuestionId,
                    AnswerValue = r.AnswerValue
                }).ToList() ?? new List<AssessmentResponseDto>()
            };
        }
    }
}
