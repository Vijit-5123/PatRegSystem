using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs
{
    public class SendCredentialsDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }
}
