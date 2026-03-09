using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;

namespace PatRegAPI.Repositories.Implementations
{
    public class AssessmentResponseRepository : IAssessmentResponseRepository
    {
        private readonly ApplicationDbContext _context;

        public AssessmentResponseRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<AssessmentResponse>> GetByAssessmentIdAsync(int assessmentId)
        {
            return await _context.AssessmentResponses
                .Where(r => r.ClinicalAssessmentId == assessmentId)
                .ToListAsync();
        }

        public async Task BulkInsertAsync(List<AssessmentResponse> responses)
        {
            _context.AssessmentResponses.AddRange(responses);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteByAssessmentIdAsync(int assessmentId)
        {
            var responses = await _context.AssessmentResponses
                .Where(r => r.ClinicalAssessmentId == assessmentId)
                .ToListAsync();

            _context.AssessmentResponses.RemoveRange(responses);
            await _context.SaveChangesAsync();
        }
    }
}
