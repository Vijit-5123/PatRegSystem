using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;

namespace PatRegAPI.Repositories.Implementations
{
    public class AssessmentQuestionRepository : IAssessmentQuestionRepository
    {
        private readonly ApplicationDbContext _context;

        public AssessmentQuestionRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<AssessmentQuestion>> GetByTemplateIdAsync(int templateId)
        {
            return await _context.AssessmentQuestions
                .Where(q => q.TemplateId == templateId)
                .OrderBy(q => q.DisplayOrder)
                .ToListAsync();
        }

        public async Task<AssessmentQuestion?> GetByIdAsync(int id)
        {
            return await _context.AssessmentQuestions.FindAsync(id);
        }

        public async Task<bool> DisplayOrderExistsAsync(int templateId, int displayOrder, int? excludeQuestionId = null)
        {
            var query = _context.AssessmentQuestions
                .Where(q => q.TemplateId == templateId && q.DisplayOrder == displayOrder);

            if (excludeQuestionId.HasValue)
                query = query.Where(q => q.Id != excludeQuestionId.Value);

            return await query.AnyAsync();
        }

        public async Task<AssessmentQuestion> CreateAsync(AssessmentQuestion question)
        {
            _context.AssessmentQuestions.Add(question);
            await _context.SaveChangesAsync();
            return question;
        }

        public async Task<AssessmentQuestion> UpdateAsync(AssessmentQuestion question)
        {
            _context.AssessmentQuestions.Update(question);
            await _context.SaveChangesAsync();
            return question;
        }

        public async Task DeleteAsync(AssessmentQuestion question)
        {
            _context.AssessmentQuestions.Remove(question);
            await _context.SaveChangesAsync();
        }
    }
}
