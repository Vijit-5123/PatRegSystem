using PatRegAPI.Models.Applications;

namespace PatRegAPI.DTOs.Applications
{
    public class ApplicationResponseDto
    {
        public Guid Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string RoleRequested { get; set; } = string.Empty;
        public string? LicenseNumber { get; set; }
        public int? YearsOfExperience { get; set; }
        public string? Organization { get; set; }
        public string? Motivation { get; set; }
        public ApplicationStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
