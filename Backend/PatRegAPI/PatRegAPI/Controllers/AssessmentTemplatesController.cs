using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.DTOs.AssessmentTemplate;
using PatRegAPI.Services.Interfaces;
using System.Security.Claims;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/assessmenttemplates")]
    [Authorize]
    public class AssessmentTemplatesController : ControllerBase
    {
        private readonly IAssessmentTemplateService _service;

        public AssessmentTemplatesController(IAssessmentTemplateService service)
        {
            _service = service;
        }

        [HttpPost]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> Create([FromBody] CreateAssessmentTemplateDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var result = await _service.CreateAsync(dto, userId!);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var templates = await _service.GetAllAsync();
            return Ok(templates);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var template = await _service.GetByIdAsync(id);
            return Ok(template);
        }

        [HttpPatch("deactivate/{id}")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> Deactivate(int id)
        {
            await _service.DeactivateAsync(id);
            return NoContent();
        }
    }
}
