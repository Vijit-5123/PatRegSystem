using PatRegAPI.Models.Enums;

namespace PatRegAPI.DTOs
{
    public class KidneyProfileResponseDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public CKDStage CKDStage { get; set; }
        public DialysisType DialysisType { get; set; }
        public DateTime? DialysisStartDate { get; set; }
        public string? PrimaryDiagnosis { get; set; }
        public string? Notes { get; set; }
    }
}
