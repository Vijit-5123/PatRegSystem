using PatRegAPI.Models.Identity;

namespace PatRegAPI.Services.Interfaces
{
    public interface ITokenService
    {
        Task<string> GenerateTokenAsync(ApplicationUser user);
    }
}
