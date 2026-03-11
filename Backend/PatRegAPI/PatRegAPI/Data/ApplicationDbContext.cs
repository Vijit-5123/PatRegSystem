using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PatRegAPI.Models;
using PatRegAPI.Models.Applications;
using PatRegAPI.Models.Enums;
using PatRegAPI.Models.Identity;

namespace PatRegAPI.Data
{
    public class ApplicationDbContext
        : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // =========================
        // DbSets
        // =========================

        public DbSet<Patient> Patients { get; set; }
        public DbSet<KidneyProfile> KidneyProfiles { get; set; }
        public DbSet<LabResult> LabResults { get; set; }
        public DbSet<Insurance> Insurances { get; set; }
        public DbSet<AssessmentTemplate> AssessmentTemplates { get; set; }
        public DbSet<AssessmentQuestion> AssessmentQuestions { get; set; }
        public DbSet<ClinicalAssessment> ClinicalAssessments { get; set; }
        public DbSet<AssessmentResponse> AssessmentResponses { get; set; }
        public DbSet<UserApplication> Applications { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // =========================
            // ENUM CONVERSIONS (Store as STRING)
            // =========================

            builder.Entity<Patient>()
                .Property(p => p.Gender)
                .HasConversion<string>();

            builder.Entity<Patient>()
                .Property(p => p.MaritalStatus)
                .HasConversion<string>();

            builder.Entity<KidneyProfile>()
                .Property(k => k.CKDStage)
                .HasConversion<string>();

            builder.Entity<KidneyProfile>()
                .Property(k => k.DialysisType)
                .HasConversion<string>();

            builder.Entity<ClinicalAssessment>()
                .Property(c => c.Status)
                .HasConversion<string>();

            builder.Entity<AssessmentQuestion>()
                .Property(q => q.QuestionType)
                .HasConversion<string>();

            builder.Entity<UserApplication>()
                .Property(a => a.Status)
                .HasConversion<string>();

            // =========================
            // UNIQUE CONSTRAINTS
            // =========================

            builder.Entity<Patient>()
                .HasIndex(p => p.MRN)
                .IsUnique();

            builder.Entity<KidneyProfile>()
                .HasIndex(k => k.PatientId)
                .IsUnique();

            builder.Entity<ApplicationUser>()
                .HasIndex(u => u.Email)
                .IsUnique();

            builder.Entity<UserApplication>(entity =>
            {
                entity.HasIndex(a => a.Email);
                entity.HasIndex(a => a.Status);
                entity.HasIndex(a => a.CreatedAt);
            });

            // =========================
            // RELATIONSHIPS
            // =========================

            // Patient → Primary Nephrologist (Doctor)
            builder.Entity<Patient>()
                .HasOne(p => p.PrimaryNephrologist)
                .WithMany()
                .HasForeignKey(p => p.PrimaryNephrologistId)
                .OnDelete(DeleteBehavior.Restrict);

            // Patient → KidneyProfile (1:1)
            builder.Entity<KidneyProfile>()
                .HasOne(k => k.Patient)
                .WithOne(p => p.KidneyProfile)
                .HasForeignKey<KidneyProfile>(k => k.PatientId)
                .OnDelete(DeleteBehavior.Restrict);

            // Patient → LabResults (1:M)
            builder.Entity<LabResult>()
                .HasOne(l => l.Patient)
                .WithMany(p => p.LabResults)
                .HasForeignKey(l => l.PatientId)
                .OnDelete(DeleteBehavior.Restrict);

            // LabResult → AddedByUser
            builder.Entity<LabResult>()
                .HasOne(l => l.AddedByUser)
                .WithMany()
                .HasForeignKey(l => l.AddedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // LabResult → Decimal Precision
            builder.Entity<LabResult>(entity =>
            {
                entity.Property(e => e.Creatinine).HasPrecision(6, 2);
                entity.Property(e => e.GFR).HasPrecision(6, 2);
                entity.Property(e => e.BUN).HasPrecision(6, 2);
                entity.Property(e => e.Potassium).HasPrecision(5, 2);
                entity.Property(e => e.Hemoglobin).HasPrecision(5, 2);
                entity.Property(e => e.Albumin).HasPrecision(5, 2);

                entity.HasIndex(e => e.PatientId);
                entity.HasIndex(e => e.TestDate);
            });

            // Patient → Insurance (1:M)
            builder.Entity<Insurance>()
                .HasOne(i => i.Patient)
                .WithMany(p => p.Insurances)
                .HasForeignKey(i => i.PatientId)
                .OnDelete(DeleteBehavior.Restrict);

            // Patient → ClinicalAssessments (1:M)
            builder.Entity<ClinicalAssessment>(entity =>
            {
                entity.HasOne(c => c.Patient)
                    .WithMany(p => p.ClinicalAssessments)
                    .HasForeignKey(c => c.PatientId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(c => c.PatientId);
                entity.HasIndex(c => c.TemplateId);
            });

            // AssessmentTemplate → ClinicalAssessments (1:M)
            builder.Entity<ClinicalAssessment>()
                .HasOne(c => c.Template)
                .WithMany()
                .HasForeignKey(c => c.TemplateId)
                .OnDelete(DeleteBehavior.Restrict);

            // ClinicalAssessment → CreatedByUser
            builder.Entity<ClinicalAssessment>()
                .HasOne(c => c.CreatedByUser)
                .WithMany()
                .HasForeignKey(c => c.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // AssessmentTemplate → Questions (1:M)
            builder.Entity<AssessmentQuestion>(entity =>
            {
                entity.HasOne(q => q.Template)
                    .WithMany(t => t.Questions)
                    .HasForeignKey(q => q.TemplateId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(q => q.TemplateId);
            });

            // ClinicalAssessment → Responses (1:M)
            builder.Entity<AssessmentResponse>(entity =>
            {
                entity.HasOne(r => r.ClinicalAssessment)
                    .WithMany(c => c.Responses)
                    .HasForeignKey(r => r.ClinicalAssessmentId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(r => r.Question)
                    .WithMany()
                    .HasForeignKey(r => r.QuestionId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(r => r.ClinicalAssessmentId);
                entity.HasIndex(r => r.QuestionId);
            });
        }
    }
}
