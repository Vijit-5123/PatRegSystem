using Microsoft.AspNetCore.SignalR.Protocol;
using PatRegAPI.Models.Enums;
using PatRegAPI.Models.Identity;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PatRegAPI.Models
{
    public class Patient
    {
        public Patient()
        {
            LabResults = new List<LabResult>();
            ClinicalAssessments = new List<ClinicalAssessment>();
            Insurances = new List<Insurance>();
        }

        [Key]
        public int Id { get; set; }

        // ---------------------------
        // MEDICAL IDENTIFIER
        // ---------------------------

        [Required]
        [MaxLength(20)]
        public string MRN { get; set; }

        // ---------------------------
        // DEMOGRAPHICS
        // ---------------------------

        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; }

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; }

        public string? MiddleName { get; set; }

        [Required]
        public DateTime DateOfBirth { get; set; }

        [Required]
        public Gender Gender { get; set; }

        [Required]
        [MaxLength(100)]
        public string Race { get; set; }

        [Required]
        [Phone]
        [MaxLength(15)]
        public string MobilePhone { get; set; }

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string Email { get; set; }

        [Required]
        [MaxLength(150)]
        public string StreetAddress { get; set; }

        [Required]
        [MaxLength(100)]
        public string City { get; set; }

        [Required]
        [MaxLength(2)]
        public string State { get; set; }

        [Required]
        [MaxLength(10)]
        public string ZipCode { get; set; }

        [MaxLength(11)]
        public string? SSN { get; set; }

        public MaritalStatus? MaritalStatus { get; set; }

        [Phone]
        public string? HomePhone { get; set; }

        public string? EmergencyContactName { get; set; }

        public string? EmergencyContactRelationship { get; set; }

        [Phone]
        public string? EmergencyContactPhone { get; set; }

        // ---------------------------
        // DOCTOR ASSIGNMENT
        // ---------------------------

        [Required]
        public string PrimaryNephrologistId { get; set; }

        [ForeignKey(nameof(PrimaryNephrologistId))]
        public ApplicationUser PrimaryNephrologist { get; set; }

        // ---------------------------
        // NAVIGATION
        // ---------------------------

        public KidneyProfile KidneyProfile { get; set; }

        public ICollection<LabResult> LabResults { get; set; }

        public ICollection<ClinicalAssessment> ClinicalAssessments { get; set; }

        public ICollection<Insurance> Insurances { get; set; }

        // ---------------------------
        // AUDIT
        // ---------------------------

        [Required]
        public string CreatedByUserId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public bool IsDeleted { get; set; } = false;
    }
}
