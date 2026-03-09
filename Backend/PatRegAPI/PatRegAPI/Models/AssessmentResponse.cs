using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PatRegAPI.Models
{
    public class AssessmentResponse
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int ClinicalAssessmentId { get; set; }

        [ForeignKey(nameof(ClinicalAssessmentId))]
        public ClinicalAssessment ClinicalAssessment { get; set; }

        [Required]
        public int QuestionId { get; set; }

        [ForeignKey(nameof(QuestionId))]
        public AssessmentQuestion Question { get; set; }

        public string? AnswerValue { get; set; }
    }
}
