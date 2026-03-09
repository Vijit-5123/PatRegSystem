using PatRegAPI.Models.Enums;

namespace PatRegAPI.DTOs
{
    public class PatientListDto
    {
        public int Id { get; set; }
        public string MRN { get; set; }

        public string FirstName { get; set; }
        public string LastName { get; set; }

        public DateTime DateOfBirth { get; set; }

        public Gender Gender { get; set; }

        public string MobilePhone { get; set; }

        public string City { get; set; }

        public string State { get; set; }
    }
}
