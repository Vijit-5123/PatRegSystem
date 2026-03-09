namespace PatRegAPI.DTOs.Insurance
{
    public class InsuranceResponseDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public string ProviderName { get; set; }
        public string? PolicyNumber { get; set; }
        public string? GroupNumber { get; set; }
        public DateTime? EffectiveDate { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public bool IsPrimary { get; set; }
    }
}
