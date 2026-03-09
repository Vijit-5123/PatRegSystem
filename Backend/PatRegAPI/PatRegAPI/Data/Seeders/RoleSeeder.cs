using Microsoft.AspNetCore.Identity;
using PatRegAPI.Constants;

namespace PatRegAPI.Data.Seeders
{
    public static class RoleSeeder
    {
        public static async Task SeedRolesAsync(RoleManager<IdentityRole> roleManager)
        {
            var roles = new[]
            {
                AppRoles.Admin,
                AppRoles.Doctor,
                AppRoles.Nurse,
                AppRoles.Receptionist
            };

            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new IdentityRole(role));
                }
            }
        }
    }
}
