using PatRegAPI.Models.Enums;

namespace PatRegAPI.DTOs
{
    public class ClinicalAssessmentResponseDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public int TemplateId { get; set; }
        public string TemplateName { get; set; }
        public AssessmentStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ReviewedAt { get; set; }
        public string CreatedBy { get; set; }
        public string? ReviewedBy { get; set; }
        public List<AssessmentResponseDto> Responses { get; set; } = new List<AssessmentResponseDto>();
    }
}
