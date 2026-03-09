using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs.Insurance
{
    public class CreateInsuranceDto
    {
        [Required]
        public int PatientId { get; set; }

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
