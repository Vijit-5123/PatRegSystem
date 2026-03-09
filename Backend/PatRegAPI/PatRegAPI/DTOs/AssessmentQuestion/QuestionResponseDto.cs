using PatRegAPI.Models.Enums;

namespace PatRegAPI.DTOs.AssessmentQuestion
{
    public class QuestionResponseDto
    {
        public int Id { get; set; }
        public int TemplateId { get; set; }
        public string QuestionText { get; set; }
        public QuestionType QuestionType { get; set; }
        public bool IsRequired { get; set; }
        public int DisplayOrder { get; set; }
        public string? OptionsJson { get; set; }
    }
}
