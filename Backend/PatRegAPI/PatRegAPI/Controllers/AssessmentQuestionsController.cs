using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.DTOs.AssessmentQuestion;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/assessmentquestions")]
    public class AssessmentQuestionsController : ControllerBase
    {
        private readonly IAssessmentQuestionService _service;

        public AssessmentQuestionsController(IAssessmentQuestionService service)
        {
            _service = service;
        }

        [Authorize(Roles = AppRoles.Admin)]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateAssessmentQuestionDto dto)
        {
            var result = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor},{AppRoles.Nurse}")]
        [HttpGet("template/{templateId}")]
        public async Task<IActionResult> GetByTemplateId(int templateId)
        {
            var questions = await _service.GetByTemplateIdAsync(templateId);
            return Ok(questions);
        }

        [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor},{AppRoles.Nurse}")]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var question = await _service.GetByIdAsync(id);
            return Ok(question);
        }

        [Authorize(Roles = AppRoles.Admin)]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
    }
}
