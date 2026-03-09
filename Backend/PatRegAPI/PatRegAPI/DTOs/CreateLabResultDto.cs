using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs
{
    public class CreateLabResultDto
    {
        [Required]
        public int PatientId { get; set; }

        [Required]
        public DateTime TestDate { get; set; }

        [Range(0, 20)]
        public decimal Creatinine { get; set; }

        [Range(0, 200)]
        public decimal GFR { get; set; }

        [Range(0, 200)]
        public decimal BUN { get; set; }

        [Range(0, 10)]
        public decimal Potassium { get; set; }

        [Range(0, 25)]
        public decimal Hemoglobin { get; set; }

        [Range(0, 10)]
        public decimal Albumin { get; set; }
    }
}
