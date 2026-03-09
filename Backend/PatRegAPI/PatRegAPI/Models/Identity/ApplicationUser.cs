using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.Models.Identity
{
    public class ApplicationUser : IdentityUser
    {
        [MaxLength(150)]
        public string? FullName { get; set; }

        [MaxLength(100)]
        public string? FacilityName { get; set; }  // Future scalability

        public bool IsActive { get; set; } = true;
    }
}
