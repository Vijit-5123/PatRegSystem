using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class KidneyProfilesController : ControllerBase
    {
        private readonly IKidneyProfileService _service;

        public KidneyProfilesController(IKidneyProfileService service)
        {
            _service = service;
        }

        // --------------------------------------------------
        // POST: api/kidneyprofiles
        // Create KidneyProfile
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Doctor)]
        [HttpPost]
        public async Task<IActionResult> CreateKidneyProfile([FromBody] CreateKidneyProfileDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _service.CreateAsync(dto);

            return CreatedAtAction(
                nameof(GetKidneyProfileByPatientId),
                new { patientId = result.PatientId },
                result);
        }

        // --------------------------------------------------
        // GET: api/kidneyprofiles/patient/{patientId}
        // Get KidneyProfile by Patient ID
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Doctor},{AppRoles.Nurse},{AppRoles.Admin}")]
        [HttpGet("patient/{patientId:int}")]
        public async Task<IActionResult> GetKidneyProfileByPatientId(int patientId)
        {
            var profile = await _service.GetByPatientIdAsync(patientId);

            if (profile == null)
                return NotFound(new { message = "Kidney profile not found." });

            return Ok(profile);
        }

        // --------------------------------------------------
        // PUT: api/kidneyprofiles/{id}
        // Update KidneyProfile
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Doctor)]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateKidneyProfile(int id, [FromBody] UpdateKidneyProfileDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var updated = await _service.UpdateAsync(id, dto);

            if (!updated)
                return NotFound(new { message = "Kidney profile not found." });

            return NoContent();
        }

        // --------------------------------------------------
        // DELETE: api/kidneyprofiles/{id}
        // Delete KidneyProfile
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Admin)]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteKidneyProfile(int id)
        {
            var deleted = await _service.DeleteAsync(id);

            if (!deleted)
                return NotFound(new { message = "Kidney profile not found." });

            return NoContent();
        }
    }
}
