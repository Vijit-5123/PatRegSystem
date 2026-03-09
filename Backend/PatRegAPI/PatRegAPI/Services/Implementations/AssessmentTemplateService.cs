using PatRegAPI.DTOs.AssessmentTemplate;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Services.Implementations
{
    public class AssessmentTemplateService : IAssessmentTemplateService
    {
        private readonly IAssessmentTemplateRepository _templateRepository;

        public AssessmentTemplateService(IAssessmentTemplateRepository templateRepository)
        {
            _templateRepository = templateRepository;
        }

        public async Task<AssessmentTemplateResponseDto> CreateAsync(CreateAssessmentTemplateDto dto, string adminUserId)
        {
            var existing = await _templateRepository.GetByNameAsync(dto.Name);
            if (existing != null)
                throw new ArgumentException($"Template with name '{dto.Name}' already exists.");

            var template = new AssessmentTemplate
            {
                Name = dto.Name,
                Description = dto.Description,
                CreatedByUserId = adminUserId,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            var created = await _templateRepository.CreateAsync(template);

            return new AssessmentTemplateResponseDto
            {
                Id = created.Id,
                Name = created.Name,
                Description = created.Description,
                IsActive = created.IsActive,
                CreatedAt = created.CreatedAt
            };
        }

        public async Task<List<AssessmentTemplateResponseDto>> GetAllAsync()
        {
            var templates = await _templateRepository.GetAllAsync();

            return templates.Select(t => new AssessmentTemplateResponseDto
            {
                Id = t.Id,
                Name = t.Name,
                Description = t.Description,
                IsActive = t.IsActive,
                CreatedAt = t.CreatedAt
            }).ToList();
        }

        public async Task<AssessmentTemplateResponseDto> GetByIdAsync(int id)
        {
            var template = await _templateRepository.GetByIdAsync(id);
            if (template == null)
                throw new KeyNotFoundException($"Template with ID {id} not found.");

            return new AssessmentTemplateResponseDto
            {
                Id = template.Id,
                Name = template.Name,
                Description = template.Description,
                IsActive = template.IsActive,
                CreatedAt = template.CreatedAt
            };
        }

        public async Task DeactivateAsync(int id)
        {
            var template = await _templateRepository.GetByIdAsync(id);
            if (template == null)
                throw new KeyNotFoundException($"Template with ID {id} not found.");

            if (await _templateRepository.IsUsedByClinicalAssessmentAsync(id))
                throw new InvalidOperationException("Cannot deactivate template that is used by clinical assessments.");

            template.IsActive = false;
            await _templateRepository.UpdateAsync(template);
        }
    }
}
