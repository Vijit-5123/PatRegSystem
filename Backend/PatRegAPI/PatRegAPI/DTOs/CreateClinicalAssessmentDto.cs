using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs
{
    public class CreateClinicalAssessmentDto
    {
        [Required]
        public int PatientId { get; set; }

        [Required]
        public int TemplateId { get; set; }
    }
}
