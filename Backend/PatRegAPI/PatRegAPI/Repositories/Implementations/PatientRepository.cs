using Microsoft.EntityFrameworkCore;
using PatRegAPI.Data;
using PatRegAPI.Models;
using PatRegAPI.Repositories.Interfaces;

namespace PatRegAPI.Repositories.Implementations
{
    public class PatientRepository : IPatientRepository
    {
        private readonly ApplicationDbContext _context;

        public PatientRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Patient> CreateAsync(Patient patient)
        {
            await _context.Patients.AddAsync(patient);
            await _context.SaveChangesAsync();
            return patient;
        }

        public async Task<IEnumerable<Patient>> GetAllAsync()
        {
            return await _context.Patients
                .Where(p => !p.IsDeleted)
                .ToListAsync();
        }

        public async Task<IEnumerable<Patient>> GetPatientListAsync()
        {
            return await _context.Patients
                .AsNoTracking()
                .Where(p => !p.IsDeleted)
                .OrderByDescending(p => p.Id)
                .Select(p => new Patient
                {
                    Id = p.Id,
                    MRN = p.MRN,
                    FirstName = p.FirstName,
                    LastName = p.LastName,
                    DateOfBirth = p.DateOfBirth,
                    Gender = p.Gender,
                    MobilePhone = p.MobilePhone,
                    City = p.City,
                    State = p.State,
                    PrimaryNephrologistId = p.PrimaryNephrologistId
                })
                .ToListAsync();
        }

        public async Task<Patient?> GetByIdAsync(int id)
        {
            return await _context.Patients
                .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);
        }

        public async Task<Patient?> GetByMRNAsync(string mrn)
        {
            return await _context.Patients
                .FirstOrDefaultAsync(p => p.MRN == mrn && !p.IsDeleted);
        }

        public async Task UpdateAsync(Patient patient)
        {
            _context.Patients.Update(patient);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Patient patient)
        {
            patient.IsDeleted = true;
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsAsync(int id)
        {
            return await _context.Patients
                .AnyAsync(p => p.Id == id && !p.IsDeleted);
        }
    }
}
