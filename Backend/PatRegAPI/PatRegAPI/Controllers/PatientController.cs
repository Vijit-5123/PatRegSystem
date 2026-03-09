using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PatientsController : ControllerBase
    {
        private readonly IPatientService _service;

        public PatientsController(IPatientService service)
        {
            _service = service;
        }

        // --------------------------------------------------
        // POST: api/patients
        // Create Patient (Initial Registration)
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Receptionist}")]
        [HttpPost]
        public async Task<IActionResult> CreatePatient([FromBody] CreatePatientDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _service.CreateAsync(dto);

            return CreatedAtAction(
                nameof(GetPatientById),
                new { id = result.Id },
                result);
        }

        // --------------------------------------------------
        // GET: api/patients
        // Get All Patients
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor},{AppRoles.Nurse}")]
        [HttpGet]
        public async Task<IActionResult> GetAllPatients()
        {
            var patients = await _service.GetAllAsync();
            return Ok(patients);
        }

        // --------------------------------------------------
        // GET: api/patients/list
        // Get Patient List (Limited Fields)
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor},{AppRoles.Nurse},{AppRoles.Receptionist}")]
        [HttpGet("list")]
        public async Task<IActionResult> GetPatientList()
        {
            var patients = await _service.GetPatientListAsync();
            return Ok(patients);
        }

        // --------------------------------------------------
        // GET: api/patients/{id}
        // Get Patient By Id
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor},{AppRoles.Nurse}")]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetPatientById(int id)
        {
            try
            {
                var patient = await _service.GetByIdAsync(id);

                if (patient == null)
                    return NotFound(new { message = "Patient not found." });

                return Ok(patient);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { message = ex.Message });
            }
        }

        // --------------------------------------------------
        // PUT: api/patients/{id}
        // Full Update
        // --------------------------------------------------
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor}")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdatePatient(int id, [FromBody] UpdatePatientDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var updated = await _service.UpdateAsync(id, dto);

            if (!updated)
                return NotFound(new { message = "Patient not found." });

            return NoContent(); // 204
        }

        // --------------------------------------------------
        // DELETE: api/patients/{id}
        // Soft Delete
        // --------------------------------------------------
        [Authorize(Roles = AppRoles.Admin)]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeletePatient(int id)
        {
            var deleted = await _service.DeleteAsync(id);

            if (!deleted)
                return NotFound(new { message = "Patient not found." });

            return NoContent(); 
        }
    }
}
