using PatRegAPI.Models.Enums;

namespace PatRegAPI.DTOs
{
    public class PatientResponseDto
    {
        public int Id { get; set; }
        public string MRN { get; set; }

        public string FirstName { get; set; }
        public string? MiddleName { get; set; }
        public string LastName { get; set; }

        public DateTime DateOfBirth { get; set; }
        public Gender Gender { get; set; }

        public string MobilePhone { get; set; }
        public string? HomePhone { get; set; }

        public string Email { get; set; }

        public string StreetAddress { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public string ZipCode { get; set; }

        public MaritalStatus? MaritalStatus { get; set; }

        public string? InsuranceProvider { get; set; }
        public string? PolicyNumber { get; set; }
        public string? GroupNumber { get; set; }

        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactRelationship { get; set; }
        public string? EmergencyContactPhone { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public bool IsDeleted { get; set; }
    }
}
