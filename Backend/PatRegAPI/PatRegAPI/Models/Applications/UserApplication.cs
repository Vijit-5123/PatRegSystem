namespace PatRegAPI.Models.Applications
{
    public class UserApplication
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
        public ApplicationStatus Status { get; set; } = ApplicationStatus.Pending;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public enum ApplicationStatus
    {
        Pending = 0,
        Approved = 1,
        Rejected = 2
    }
}
