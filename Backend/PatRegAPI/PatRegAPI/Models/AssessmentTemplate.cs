using System.ComponentModel.DataAnnotations;
using PatRegAPI.Models.Identity;

namespace PatRegAPI.Models
{
    public class AssessmentTemplate
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string Name { get; set; }

        [MaxLength(250)]
        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;

        [Required]
        public string CreatedByUserId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<AssessmentQuestion> Questions { get; set; }

        public AssessmentTemplate()
        {
            Questions = new List<AssessmentQuestion>();
        }
    }
}
