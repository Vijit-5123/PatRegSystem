using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs.AssessmentTemplate
{
    public class CreateAssessmentTemplateDto
    {
        [Required]
        [MaxLength(150)]
        public string Name { get; set; }

        [MaxLength(250)]
        public string? Description { get; set; }
    }
}
