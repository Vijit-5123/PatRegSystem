using Microsoft.AspNetCore.Identity;
using PatRegAPI.Constants;
using PatRegAPI.Models.Identity;

namespace PatRegAPI.Data.Seeders
{
    public static class AdminSeeder
    {
        public static async Task SeedAdminAsync(
            UserManager<ApplicationUser> userManager,
            RoleManager<IdentityRole> roleManager)
        {
            // 1️⃣ Ensure Admin role exists
            if (!await roleManager.RoleExistsAsync(AppRoles.Admin))
            {
                await roleManager.CreateAsync(new IdentityRole(AppRoles.Admin));
            }

            // 2️⃣ Check if Admin user already exists
            var adminEmail = "admin@kidneycare.com";

            var existingAdmin = await userManager.FindByEmailAsync(adminEmail);

            if (existingAdmin != null)
                return; // Already seeded

            // 3️⃣ Create Admin user
            var adminUser = new ApplicationUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                FullName = "System Administrator",
                FacilityName = "Main Dialysis Center",
                EmailConfirmed = true,
                IsActive = true
            };

            var result = await userManager.CreateAsync(adminUser, "Admin123");

            if (!result.Succeeded)
            {
                throw new Exception("Failed to create default Admin user: " +
                    string.Join(", ", result.Errors.Select(e => e.Description)));
            }

            // 4️⃣ Assign Admin role
            await userManager.AddToRoleAsync(adminUser, AppRoles.Admin);
        }
    }
}