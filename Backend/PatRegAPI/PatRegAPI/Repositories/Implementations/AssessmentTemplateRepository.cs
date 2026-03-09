using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;

namespace PatRegAPI.Repositories.Implementations
{
    public class AssessmentTemplateRepository : IAssessmentTemplateRepository
    {
        private readonly ApplicationDbContext _context;

        public AssessmentTemplateRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<AssessmentTemplate>> GetAllAsync()
        {
            return await _context.AssessmentTemplates
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();
        }

        public async Task<AssessmentTemplate?> GetByIdAsync(int id)
        {
            return await _context.AssessmentTemplates.FindAsync(id);
        }

        public async Task<AssessmentTemplate?> GetByNameAsync(string name)
        {
            return await _context.AssessmentTemplates
                .FirstOrDefaultAsync(t => t.Name == name);
        }

        public async Task<bool> IsUsedByClinicalAssessmentAsync(int templateId)
        {
            return await _context.ClinicalAssessments
                .AnyAsync(c => c.TemplateId == templateId);
        }

        public async Task<AssessmentTemplate> CreateAsync(AssessmentTemplate template)
        {
            _context.AssessmentTemplates.Add(template);
            await _context.SaveChangesAsync();
            return template;
        }

        public async Task<AssessmentTemplate> UpdateAsync(AssessmentTemplate template)
        {
            _context.AssessmentTemplates.Update(template);
            await _context.SaveChangesAsync();
            return template;
        }
    }
}
