using PatRegAPI.Models.Identity;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PatRegAPI.Models
{
    public class LabResult
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int PatientId { get; set; }

        [ForeignKey(nameof(PatientId))]
        public Patient Patient { get; set; }

        [Required]
        public DateTime TestDate { get; set; }

        public decimal Creatinine { get; set; }
        public decimal GFR { get; set; }
        public decimal BUN { get; set; }
        public decimal Potassium { get; set; }
        public decimal Hemoglobin { get; set; }
        public decimal Albumin { get; set; }

        [Required]
        public string AddedByUserId { get; set; }

        [ForeignKey(nameof(AddedByUserId))]
        public ApplicationUser AddedByUser { get; set; }
    }
}
