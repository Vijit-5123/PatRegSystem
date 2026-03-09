namespace PatRegAPI.Services.Interfaces
{
    public interface IEmailService
    {
        Task SendCredentialsEmailAsync(string email, string password);
        Task SendPasswordResetEmailAsync(string email, string resetLink);
    }
}
