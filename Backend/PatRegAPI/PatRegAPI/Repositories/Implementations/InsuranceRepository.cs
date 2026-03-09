using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;

namespace PatRegAPI.Repositories.Implementations
{
    public class InsuranceRepository : IInsuranceRepository
    {
        private readonly ApplicationDbContext _context;

        public InsuranceRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Insurance>> GetByPatientIdAsync(int patientId)
        {
            return await _context.Insurances
                .Where(i => i.PatientId == patientId)
                .OrderByDescending(i => i.IsPrimary)
                .ThenBy(i => i.Id)
                .ToListAsync();
        }

        public async Task<Insurance?> GetByIdAsync(int id)
        {
            return await _context.Insurances
                .FirstOrDefaultAsync(i => i.Id == id);
        }

        public async Task<Insurance?> GetPrimaryInsuranceAsync(int patientId)
        {
            return await _context.Insurances
                .FirstOrDefaultAsync(i => i.PatientId == patientId && i.IsPrimary);
        }

        public async Task<Insurance> CreateAsync(Insurance insurance)
        {
            _context.Insurances.Add(insurance);
            await _context.SaveChangesAsync();
            return insurance;
        }

        public async Task UpdateAsync(Insurance insurance)
        {
            _context.Insurances.Update(insurance);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Insurance insurance)
        {
            _context.Insurances.Remove(insurance);
            await _context.SaveChangesAsync();
        }
    }
}
