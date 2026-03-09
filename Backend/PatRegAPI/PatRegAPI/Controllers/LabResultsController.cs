using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.Services.Interfaces;
using System.Security.Claims;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LabResultsController : ControllerBase
    {
        private readonly ILabResultService _service;

        public LabResultsController(ILabResultService service)
        {
            _service = service;
        }

        // --------------------------------------------------
        // POST: api/labresults
        // Create LabResult
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Doctor},{AppRoles.Nurse}")]
        [HttpPost]
        public async Task<IActionResult> CreateLabResult([FromBody] CreateLabResultDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId))
                return Unauthorized(new { message = "User not authenticated." });

            var result = await _service.CreateAsync(dto, userId);

            return CreatedAtAction(
                nameof(GetLabResultsByPatientId),
                new { patientId = result.PatientId },
                result);
        }

        // --------------------------------------------------
        // GET: api/labresults/patient/{patientId}
        // Get LabResults by Patient ID
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Doctor},{AppRoles.Nurse},{AppRoles.Admin}")]
        [HttpGet("patient/{patientId:int}")]
        public async Task<IActionResult> GetLabResultsByPatientId(int patientId)
        {
            var results = await _service.GetByPatientIdAsync(patientId);
            return Ok(results);
        }

        // --------------------------------------------------
        // PUT: api/labresults/{id}
        // Update LabResult
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Doctor)]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateLabResult(int id, [FromBody] UpdateLabResultDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var updated = await _service.UpdateAsync(id, dto);

            if (!updated)
                return NotFound(new { message = "Lab result not found." });

            return NoContent();
        }

        // --------------------------------------------------
        // DELETE: api/labresults/{id}
        // Delete LabResult
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Admin)]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteLabResult(int id)
        {
            var deleted = await _service.DeleteAsync(id);

            if (!deleted)
                return NotFound(new { message = "Lab result not found." });

            return NoContent();
        }
    }
}
