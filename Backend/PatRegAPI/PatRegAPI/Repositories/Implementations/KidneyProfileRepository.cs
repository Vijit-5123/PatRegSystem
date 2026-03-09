using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;

namespace PatRegAPI.Repositories.Implementations
{
    public class KidneyProfileRepository : IKidneyProfileRepository
    {
        private readonly ApplicationDbContext _context;

        public KidneyProfileRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<KidneyProfile?> GetByPatientIdAsync(int patientId)
        {
            return await _context.KidneyProfiles
                .FirstOrDefaultAsync(k => k.PatientId == patientId);
        }

        public async Task<KidneyProfile?> GetByIdAsync(int id)
        {
            return await _context.KidneyProfiles
                .FirstOrDefaultAsync(k => k.Id == id);
        }

        public async Task<IEnumerable<KidneyProfile>> GetAllAsync()
        {
            return await _context.KidneyProfiles
                .Include(k => k.Patient)
                .ToListAsync();
        }

        public async Task CreateAsync(KidneyProfile profile)
        {
            await _context.KidneyProfiles.AddAsync(profile);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(KidneyProfile profile)
        {
            _context.KidneyProfiles.Update(profile);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(KidneyProfile profile)
        {
            _context.KidneyProfiles.Remove(profile);
            await _context.SaveChangesAsync();
        }
    }
}
