using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.DTOs.Insurance;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/insurances")]
    [Authorize]
    public class InsurancesController : ControllerBase
    {
        private readonly IInsuranceService _service;

        public InsurancesController(IInsuranceService service)
        {
            _service = service;
        }

        // GET: api/insurances/patient/{patientId}
        [HttpGet("patient/{patientId}")]
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor},{AppRoles.Nurse}")]
        public async Task<IActionResult> GetByPatientId(int patientId)
        {
            var insurances = await _service.GetByPatientIdAsync(patientId);
            return Ok(insurances);
        }

        // GET: api/insurances/{id}
        [HttpGet("{id}")]
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor},{AppRoles.Nurse}")]
        public async Task<IActionResult> GetById(int id)
        {
            var insurance = await _service.GetByIdAsync(id);
            
            if (insurance == null)
                return NotFound(new { message = "Insurance not found." });

            return Ok(insurance);
        }

        // POST: api/insurances
        [HttpPost]
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Receptionist}")]
        public async Task<IActionResult> Create([FromBody] CreateInsuranceDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var result = await _service.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT: api/insurances/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Receptionist}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateInsuranceDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var updated = await _service.UpdateAsync(id, dto);
                
                if (!updated)
                    return NotFound(new { message = "Insurance not found." });

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // DELETE: api/insurances/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            
            if (!deleted)
                return NotFound(new { message = "Insurance not found." });

            return NoContent();
        }

        // PATCH: api/insurances/{id}/set-primary
        [HttpPatch("{id}/set-primary")]
        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Receptionist}")]
        public async Task<IActionResult> SetPrimary(int id)
        {
            var updated = await _service.SetPrimaryAsync(id);
            
            if (!updated)
                return NotFound(new { message = "Insurance not found." });

            return NoContent();
        }
    }
}
