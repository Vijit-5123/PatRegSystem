using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.DTOs.Applications;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/applications")]
    public class ApplicationsController : ControllerBase
    {
        private readonly IApplicationService _service;

        public ApplicationsController(IApplicationService service)
        {
            _service = service;
        }

        // POST: api/applications (Public - No Auth Required)
        [HttpPost]
        [AllowAnonymous]
        public async Task<IActionResult> Create([FromBody] CreateApplicationDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetAll), new { id = result.Id }, result);
        }

        // GET: api/applications (Admin Only)
        [HttpGet]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> GetAll()
        {
            var applications = await _service.GetAllAsync();
            return Ok(applications);
        }

        // PUT: api/applications/{id}/approve (Admin Only)
        [HttpPut("{id}/approve")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> Approve(Guid id)
        {
            var updated = await _service.ApproveAsync(id);

            if (!updated)
                return NotFound(new { message = "Application not found." });

            return NoContent();
        }

        // PUT: api/applications/{id}/reject (Admin Only)
        [HttpPut("{id}/reject")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> Reject(Guid id)
        {
            var updated = await _service.RejectAsync(id);

            if (!updated)
                return NotFound(new { message = "Application not found." });

            return NoContent();
        }

        // DELETE: api/applications/{id} (Admin Only)
        [HttpDelete("{id}")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _service.DeleteAsync(id);

            if (!deleted)
                return NotFound(new { message = "Application not found." });

            return NoContent();
        }
    }
}
