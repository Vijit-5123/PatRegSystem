using PatRegAPI.Models.Enums;
using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs
{
    public class UpdatePatientDto
    {
        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; }

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; }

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

        [Required]
        public string PrimaryNephrologistId { get; set; }

        // Optional fields
        [MaxLength(100)]
        public string? MiddleName { get; set; }

        [MaxLength(11)]
        public string? SSN { get; set; }

        public MaritalStatus? MaritalStatus { get; set; }

        [Phone]
        public string? HomePhone { get; set; }

        public string? EmergencyContactName { get; set; }

        public string? EmergencyContactRelationship { get; set; }

        [Phone]
        public string? EmergencyContactPhone { get; set; }
    }
}
