using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;

namespace PatRegAPI.Repositories.Implementations
{
    public class LabResultRepository : ILabResultRepository
    {
        private readonly ApplicationDbContext _context;

        public LabResultRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<LabResult>> GetByPatientIdAsync(int patientId)
        {
            return await _context.LabResults
                .Where(l => l.PatientId == patientId)
                .OrderByDescending(l => l.TestDate)
                .ToListAsync();
        }

        public async Task<LabResult?> GetByIdAsync(int id)
        {
            return await _context.LabResults
                .FirstOrDefaultAsync(l => l.Id == id);
        }

        public async Task CreateAsync(LabResult lab)
        {
            await _context.LabResults.AddAsync(lab);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(LabResult lab)
        {
            _context.LabResults.Update(lab);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(LabResult lab)
        {
            _context.LabResults.Remove(lab);
            await _context.SaveChangesAsync();
        }
    }
}
