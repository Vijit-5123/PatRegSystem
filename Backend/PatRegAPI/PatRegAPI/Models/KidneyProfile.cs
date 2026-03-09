using PatRegAPI.Models.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PatRegAPI.Models
{
    public class KidneyProfile
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int PatientId { get; set; }

        [ForeignKey(nameof(PatientId))]
        public Patient Patient { get; set; }

        [Required]
        public CKDStage CKDStage { get; set; }

        [Required]
        public DialysisType DialysisType { get; set; }

        public DateTime? DialysisStartDate { get; set; }

        [MaxLength(250)]
        public string? PrimaryDiagnosis { get; set; }

        public string? Notes { get; set; }
    }
}
