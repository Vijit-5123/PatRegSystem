using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;

namespace PatRegAPI.Repositories.Implementations
{
    public class ClinicalAssessmentRepository : IClinicalAssessmentRepository
    {
        private readonly ApplicationDbContext _context;

        public ClinicalAssessmentRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ClinicalAssessment?> GetByIdAsync(int id)
        {
            return await _context.ClinicalAssessments
                .Include(c => c.Template)
                .Include(c => c.CreatedByUser)
                .Include(c => c.Responses)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<List<ClinicalAssessment>> GetByPatientIdAsync(int patientId)
        {
            return await _context.ClinicalAssessments
                .Include(c => c.Template)
                .Include(c => c.CreatedByUser)
                .Where(c => c.PatientId == patientId)
                .OrderByDescending(c => c.CreatedAt)
                .ToListAsync();
        }

        public async Task CreateAsync(ClinicalAssessment entity)
        {
            await _context.ClinicalAssessments.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(ClinicalAssessment entity)
        {
            _context.ClinicalAssessments.Update(entity);
            await _context.SaveChangesAsync();
        }
    }
}
