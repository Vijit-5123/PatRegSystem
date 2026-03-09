using System.Net;
using System.Net.Mail;
using PatRegAPI.Services.Interfaces;

namespace PatRegAPI.Services.Implementations
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task SendCredentialsEmailAsync(string email, string password)
        {
            try
            {
                var smtpSettings = _configuration.GetSection("Smtp");
                var smtpHost = smtpSettings["Host"];
                var smtpPort = int.Parse(smtpSettings["Port"] ?? "587");
                var smtpUser = smtpSettings["User"];
                var smtpPassword = smtpSettings["Password"];
                var fromEmail = smtpSettings["FromEmail"];

                using (var client = new SmtpClient(smtpHost, smtpPort))
                {
                    client.EnableSsl = true;
                    client.Credentials = new NetworkCredential(smtpUser, smtpPassword);

                    var subject = "IKC Platform Account Created";
                    var body = $@"
Your account has been created on the IKC Platform.

Email: {email}
Password: {password}

Login URL: https://localhost:4200/login

Please change your password after first login.
";

                    var mailMessage = new MailMessage(fromEmail, email, subject, body);
                    await client.SendMailAsync(mailMessage);

                    _logger.LogInformation($"Credentials email sent to {email}");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError($"Failed to send credentials email to {email}: {ex.Message}");
                throw;
            }
        }

        public async Task SendPasswordResetEmailAsync(string email, string resetLink)
        {
            try
            {
                var smtpSettings = _configuration.GetSection("Smtp");
                var smtpHost = smtpSettings["Host"];
                var smtpPort = int.Parse(smtpSettings["Port"] ?? "587");
                var smtpUser = smtpSettings["User"];
                var smtpPassword = smtpSettings["Password"];
                var fromEmail = smtpSettings["FromEmail"];

                using (var client = new SmtpClient(smtpHost, smtpPort))
                {
                    client.EnableSsl = true;
                    client.Credentials = new NetworkCredential(smtpUser, smtpPassword);

                    var subject = "IKC Platform Password Reset";
                    var body = $@"
<html>
<body>
<h2>Password Reset Request</h2>
<p>You requested a password reset for your IKC Platform account.</p>
<p>Click the link below to reset your password:</p>
<p><a href='{resetLink}'>Reset Password</a></p>
<p>This link expires automatically.</p>
<p>If you did not request this, please ignore this email.</p>
</body>
</html>
";

                    var mailMessage = new MailMessage(fromEmail, email, subject, body)
                    {
                        IsBodyHtml = true
                    };
                    await client.SendMailAsync(mailMessage);

                    _logger.LogInformation($"Password reset email sent to {email}");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError($"Failed to send password reset email to {email}: {ex.Message}");
                throw;
            }
        }
    }
}
