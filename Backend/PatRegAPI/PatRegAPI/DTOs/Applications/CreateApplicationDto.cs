using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs.Applications
{
    public class CreateApplicationDto
    {
        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Phone]
        public string? Phone { get; set; }

        [Required]
        public string RoleRequested { get; set; } = string.Empty;

        [StringLength(50)]
        public string? LicenseNumber { get; set; }

        [Range(0, 100)]
        public int? YearsOfExperience { get; set; }

        [StringLength(150)]
        public string? Organization { get; set; }

        [StringLength(500)]
        public string? Motivation { get; set; }
    }
}
