using Microsoft.AspNetCore.Mvc;

namespace PatRegAPI.Controllers
{
    [ApiController]
    [Route("api/zipcode")]
    public class ZipCodeController : ControllerBase
    {
        private readonly HttpClient _httpClient;

        public ZipCodeController(IHttpClientFactory factory)
        {
            _httpClient = factory.CreateClient();
        }

        [HttpGet("{zip}")]
        public async Task<IActionResult> GetZipData(string zip)
        {
            var response = await _httpClient.GetAsync($"https://api.zippopotam.us/us/{zip}");

            if (!response.IsSuccessStatusCode)
                return NotFound();

            var content = await response.Content.ReadAsStringAsync();
            return Content(content, "application/json");
        }
    }
}
