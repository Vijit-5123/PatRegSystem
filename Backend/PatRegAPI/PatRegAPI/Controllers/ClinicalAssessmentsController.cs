using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.DTOs.AssessmentResponse;
using PatRegAPI.Services.Interfaces;
using System.Security.Claims;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ClinicalAssessmentsController : ControllerBase
    {
        private readonly IClinicalAssessmentService _service;

        public ClinicalAssessmentsController(IClinicalAssessmentService service)
        {
            _service = service;
        }

        // --------------------------------------------------
        // POST: api/clinicalassessments
        // Create ClinicalAssessment
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Doctor)]
        [HttpPost]
        public async Task<IActionResult> CreateClinicalAssessment([FromBody] CreateClinicalAssessmentDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "User not authenticated." });

            var result = await _service.CreateAsync(dto, userId);

            return CreatedAtAction(
                nameof(GetClinicalAssessmentsByPatient),
                new { patientId = result.PatientId },
                result);
        }

        // --------------------------------------------------
        // POST: api/clinicalassessments/{id}/responses
        // Submit Responses to ClinicalAssessment
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Doctor)]
        [HttpPost("{id:int}/responses")]
        public async Task<IActionResult> SubmitResponses(int id, [FromBody] List<ResponseDto> responses)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "User not authenticated." });

            await _service.SubmitResponsesAsync(id, responses, userId);

            return NoContent();
        }

        // --------------------------------------------------
        // POST: api/clinicalassessments/submit/{id}
        // Submit ClinicalAssessment
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Doctor)]
        [HttpPost("submit/{id:int}")]
        public async Task<IActionResult> SubmitClinicalAssessment(int id)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "User not authenticated." });

            var submitted = await _service.SubmitAsync(id, userId);

            if (!submitted)
                return NotFound(new { message = "Clinical assessment not found." });

            return NoContent();
        }

        // --------------------------------------------------
        // POST: api/clinicalassessments/review/{id}
        // Review ClinicalAssessment
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Admin)]
        [HttpPost("review/{id:int}")]
        public async Task<IActionResult> ReviewClinicalAssessment(int id)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "User not authenticated." });

            var reviewed = await _service.ReviewAsync(id, userId);

            if (!reviewed)
                return NotFound(new { message = "Clinical assessment not found." });

            return NoContent();
        }

        // --------------------------------------------------
        // GET: api/clinicalassessments/{id}
        // Get ClinicalAssessment by ID
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Doctor},{AppRoles.Nurse},{AppRoles.Admin}")]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetClinicalAssessmentById(int id)
        {
            var assessment = await _service.GetByIdAsync(id);
            return Ok(assessment);
        }

        // --------------------------------------------------
        // GET: api/clinicalassessments/patient/{patientId}
        // Get ClinicalAssessments by Patient ID
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Doctor},{AppRoles.Nurse},{AppRoles.Admin}")]
        [HttpGet("patient/{patientId:int}")]
        public async Task<IActionResult> GetClinicalAssessmentsByPatient(int patientId)
        {
            var assessments = await _service.GetByPatientAsync(patientId);
            return Ok(assessments);
        }
    }
}
