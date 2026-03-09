using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PatRegAPI.Models
{
    public class Insurance
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int PatientId { get; set; }

        [ForeignKey(nameof(PatientId))]
        public Patient Patient { get; set; }

        [Required]
        [MaxLength(150)]
        public string ProviderName { get; set; }

        [MaxLength(50)]
        public string? PolicyNumber { get; set; }

        [MaxLength(50)]
        public string? GroupNumber { get; set; }

        public DateTime? EffectiveDate { get; set; }

        public DateTime? ExpiryDate { get; set; }

        public bool IsPrimary { get; set; }
    }
}
