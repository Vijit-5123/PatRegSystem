using System.ComponentModel.DataAnnotations;

namespace PatRegAPI.DTOs.AssessmentResponse
{
    public class ResponseDto
    {
        [Required]
        public int QuestionId { get; set; }

        public string? AnswerValue { get; set; }
    }
}
