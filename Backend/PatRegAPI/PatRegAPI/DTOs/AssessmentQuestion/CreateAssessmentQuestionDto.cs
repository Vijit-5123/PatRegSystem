using PatRegAPI.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs.AssessmentQuestion
{
    public class CreateAssessmentQuestionDto
    {
        [Required]
        public int TemplateId { get; set; }

        [Required]
        [MaxLength(500)]
        public string QuestionText { get; set; }

        [Required]
        public QuestionType QuestionType { get; set; }

        public bool IsRequired { get; set; }

        [Required]
        public int DisplayOrder { get; set; }

        public string? OptionsJson { get; set; }
    }
}
