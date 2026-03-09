using PatRegAPI.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs
{
    public class CreateKidneyProfileDto
    {
        [Required]
        public int PatientId { get; set; }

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
