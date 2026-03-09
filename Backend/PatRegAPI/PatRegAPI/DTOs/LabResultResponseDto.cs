namespace PatRegAPI.DTOs
{
    public class LabResultResponseDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public DateTime TestDate { get; set; }
        public decimal Creatinine { get; set; }
        public decimal GFR { get; set; }
        public decimal BUN { get; set; }
        public decimal Potassium { get; set; }
        public decimal Hemoglobin { get; set; }
        public decimal Albumin { get; set; }
        public string AddedByUserId { get; set; }
    }
}
