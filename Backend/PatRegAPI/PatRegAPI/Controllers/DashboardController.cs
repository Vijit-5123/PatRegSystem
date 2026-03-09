using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PatRegAPI.Constants;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Doctor},{AppRoles.Nurse}")]
    public class DashboardController : ControllerBase
    {
        private readonly IPatientService _patientService;

        public DashboardController(IPatientService patientService)
        {
            _patientService = patientService;
        }

        [HttpGet("statistics")]
        public async Task<IActionResult> GetStatistics()
        {
            var stats = await _patientService.GetDashboardStatisticsAsync();
            return Ok(stats);
        }
    }
}
