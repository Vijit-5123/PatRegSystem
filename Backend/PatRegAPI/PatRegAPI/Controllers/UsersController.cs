using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PatRegAPI.Constants;
using PatRegAPI.DTOs;
using PatRegAPI.Models.Identity;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/users")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IEmailService _emailService;

        public UsersController(UserManager<ApplicationUser> userManager, IEmailService emailService)
        {
            _userManager = userManager;
            _emailService = emailService;
        }

        [HttpGet]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userManager.Users.ToListAsync();
            var result = new List<object>();

            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                result.Add(new
                {
                    id = user.Id,
                    fullName = user.FullName,
                    email = user.Email,
                    role = roles.FirstOrDefault() ?? "User",
                    isActive = user.IsActive
                });
            }

            return Ok(result.OrderBy(u => ((dynamic)u).fullName));
        }

        [HttpGet("doctors")]
        public async Task<IActionResult> GetDoctors()
        {
            var doctors = await _userManager.GetUsersInRoleAsync(AppRoles.Doctor);
            
            var result = doctors
                .Where(d => d.IsActive)
                .Select(d => new
                {
                    id = d.Id,
                    fullName = d.FullName,
                    email = d.Email
                })
                .OrderBy(d => d.fullName)
                .ToList();

            return Ok(result);
        }

        [HttpPatch("{id}/role")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> UpdateUserRole(string id, [FromBody] UpdateRoleDto dto)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
                return NotFound("User not found");

            var currentRoles = await _userManager.GetRolesAsync(user);
            await _userManager.RemoveFromRolesAsync(user, currentRoles);
            await _userManager.AddToRoleAsync(user, dto.Role);

            var roles = await _userManager.GetRolesAsync(user);
            return Ok(new
            {
                id = user.Id,
                fullName = user.FullName,
                email = user.Email,
                role = roles.FirstOrDefault() ?? "User",
                isActive = user.IsActive
            });
        }

        [HttpPatch("{id}/activate")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> ActivateUser(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
                return NotFound("User not found");

            user.IsActive = true;
            await _userManager.UpdateAsync(user);

            return NoContent();
        }

        [HttpPost("send-credentials")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> SendCredentials([FromBody] SendCredentialsDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            await _emailService.SendCredentialsEmailAsync(dto.Email, dto.Password);
            return Ok(new { message = "Credentials email sent successfully." });
        }

        [HttpPatch("{id}/deactivate")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> DeactivateUser(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
                return NotFound("User not found");

            user.IsActive = false;
            await _userManager.UpdateAsync(user);

            return NoContent();
        }
    }

    public class UpdateRoleDto
    {
        public string Role { get; set; } = string.Empty;
    }
}
