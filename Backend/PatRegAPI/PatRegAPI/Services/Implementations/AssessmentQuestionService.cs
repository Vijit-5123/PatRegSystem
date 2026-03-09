using PatRegAPI.DTOs.AssessmentQuestion;
using PatRegAPI.Models;
using PatRegAPI.Models.Enums;
using PatRegAPI.Repositories.Interfaces;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Services.Implementations
{
    public class AssessmentQuestionService : IAssessmentQuestionService
    {
        private readonly IAssessmentQuestionRepository _questionRepository;
        private readonly IAssessmentTemplateRepository _templateRepository;

        public AssessmentQuestionService(
            IAssessmentQuestionRepository questionRepository,
            IAssessmentTemplateRepository templateRepository)
        {
            _questionRepository = questionRepository;
            _templateRepository = templateRepository;
        }

        public async Task<QuestionResponseDto> CreateAsync(CreateAssessmentQuestionDto dto)
        {
            var template = await _templateRepository.GetByIdAsync(dto.TemplateId);
            if (template == null)
                throw new KeyNotFoundException($"Template with ID {dto.TemplateId} not found.");

            if (!template.IsActive)
                throw new InvalidOperationException("Cannot add questions to inactive template.");

            if (await _questionRepository.DisplayOrderExistsAsync(dto.TemplateId, dto.DisplayOrder))
                throw new ArgumentException($"DisplayOrder {dto.DisplayOrder} already exists for this template.");

            if ((dto.QuestionType == QuestionType.Dropdown || dto.QuestionType == QuestionType.Radio) 
                && string.IsNullOrWhiteSpace(dto.OptionsJson))
                throw new ArgumentException("OptionsJson is required for Dropdown and Radio question types.");

            var question = new AssessmentQuestion
            {
                TemplateId = dto.TemplateId,
                QuestionText = dto.QuestionText,
                QuestionType = dto.QuestionType,
                IsRequired = dto.IsRequired,
                DisplayOrder = dto.DisplayOrder,
                OptionsJson = dto.OptionsJson
            };

            var created = await _questionRepository.CreateAsync(question);

            return new QuestionResponseDto
            {
                Id = created.Id,
                TemplateId = created.TemplateId,
                QuestionText = created.QuestionText,
                QuestionType = created.QuestionType,
                IsRequired = created.IsRequired,
                DisplayOrder = created.DisplayOrder,
                OptionsJson = created.OptionsJson
            };
        }

        public async Task<List<QuestionResponseDto>> GetByTemplateIdAsync(int templateId)
        {
            var questions = await _questionRepository.GetByTemplateIdAsync(templateId);

            return questions.Select(q => new QuestionResponseDto
            {
                Id = q.Id,
                TemplateId = q.TemplateId,
                QuestionText = q.QuestionText,
                QuestionType = q.QuestionType,
                IsRequired = q.IsRequired,
                DisplayOrder = q.DisplayOrder,
                OptionsJson = q.OptionsJson
            }).ToList();
        }

        public async Task<QuestionResponseDto> GetByIdAsync(int id)
        {
            var question = await _questionRepository.GetByIdAsync(id);
            if (question == null)
                throw new KeyNotFoundException($"Question with ID {id} not found.");

            return new QuestionResponseDto
            {
                Id = question.Id,
                TemplateId = question.TemplateId,
                QuestionText = question.QuestionText,
                QuestionType = question.QuestionType,
                IsRequired = question.IsRequired,
                DisplayOrder = question.DisplayOrder,
                OptionsJson = question.OptionsJson
            };
        }

        public async Task DeleteAsync(int id)
        {
            var question = await _questionRepository.GetByIdAsync(id);
            if (question == null)
                throw new KeyNotFoundException($"Question with ID {id} not found.");

            await _questionRepository.DeleteAsync(question);
        }
    }
}
