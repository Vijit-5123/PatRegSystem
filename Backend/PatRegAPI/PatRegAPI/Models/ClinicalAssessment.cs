using PatRegAPI.Models.Enums;
using PatRegAPI.Models.Identity;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PatRegAPI.Models
{
    public class ClinicalAssessment
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int PatientId { get; set; }

        [ForeignKey(nameof(PatientId))]
        public Patient Patient { get; set; }

        [Required]
        public int TemplateId { get; set; }

        [ForeignKey(nameof(TemplateId))]
        public AssessmentTemplate Template { get; set; }

        [Required]
        public string CreatedByUserId { get; set; }

        [ForeignKey(nameof(CreatedByUserId))]
        public ApplicationUser CreatedByUser { get; set; }

        public AssessmentStatus Status { get; set; } = AssessmentStatus.Draft;

        public string? ReviewedByUserId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? ReviewedAt { get; set; }

        public ICollection<AssessmentResponse> Responses { get; set; }

        public ClinicalAssessment()
        {
            Responses = new List<AssessmentResponse>();
        }
    }
}
