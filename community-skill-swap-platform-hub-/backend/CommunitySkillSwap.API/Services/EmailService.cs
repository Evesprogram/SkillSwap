using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace SkillSwap.Api.Services;

public class EmailService
{
    private readonly IConfiguration _configuration;

    public EmailService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public async Task SendVerificationEmailAsync(
        string recipientEmail,
        string otpCode)
    {
        var smtpHost = _configuration["EmailSettings:SmtpHost"] ?? "smtp.gmail.com";
        var smtpPort = int.Parse(
            _configuration["EmailSettings:SmtpPort"] ?? "587"
        );
        var senderEmail = _configuration["EmailSettings:SenderEmail"] ?? "noreply@skillswap.co.za";
        var senderPassword = _configuration["EmailSettings:SenderPassword"] ?? string.Empty;

        var message = new MimeMessage();

        message.From.Add(
            new MailboxAddress("SkillSwap SA", senderEmail)
        );

        message.To.Add(
            MailboxAddress.Parse(recipientEmail)
        );

        message.Subject = "SkillSwap SA - Verify Your Email";

        message.Body = new TextPart("html")
{
    Text = $"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify your SkillSwap SA account</title>
    </head>

    <body style="
        margin: 0;
        padding: 0;
        background-color: #f4f6f8;
        font-family: Arial, Helvetica, sans-serif;
        color: #1f2937;
    ">

        <div style="
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 18px rgba(0,0,0,0.08);
        ">

            <!-- Header -->
            <div style="
                background-color: #12265f;
                padding: 28px 32px;
                text-align: center;
            ">
                <h1 style="
                    margin: 0;
                    color: #ffffff;
                    font-size: 26px;
                    font-weight: 700;
                ">
                    SkillSwap SA
                </h1>

                <p style="
                    margin: 8px 0 0;
                    color: #dbe4ff;
                    font-size: 14px;
                ">
                    Share skills. Build connections.
                </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 36px;">

                <h2 style="
                    margin-top: 0;
                    font-size: 24px;
                    color: #111827;
                ">
                    Verify your email address
                </h2>

                <p style="
                    font-size: 16px;
                    line-height: 1.6;
                    color: #4b5563;
                ">
                    Welcome to SkillSwap SA!
                </p>

                <p style="
                    font-size: 16px;
                    line-height: 1.6;
                    color: #4b5563;
                ">
                    To complete your registration and secure your account,
                    please enter the verification code below:
                </p>

                <!-- OTP -->
                <div style="
                    margin: 30px 0;
                    padding: 24px;
                    background-color: #f3f6ff;
                    border: 1px solid #dbe4ff;
                    border-radius: 10px;
                    text-align: center;
                ">

                    <p style="
                        margin: 0 0 10px;
                        font-size: 13px;
                        font-weight: 600;
                        color: #6b7280;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                    ">
                        Verification Code
                    </p>

                    <div style="
                        font-size: 34px;
                        font-weight: 700;
                        letter-spacing: 8px;
                        color: #12265f;
                    ">
                        {otpCode}
                    </div>

                </div>

                <p style="
                    font-size: 14px;
                    line-height: 1.6;
                    color: #6b7280;
                ">
                    This verification code will expire in
                    <strong>10 minutes</strong>.
                </p>

                <p style="
                    font-size: 14px;
                    line-height: 1.6;
                    color: #6b7280;
                ">
                    If you did not create a SkillSwap SA account,
                    you can safely ignore this email.
                </p>

                <p style="
                    margin-top: 32px;
                    font-size: 15px;
                    line-height: 1.6;
                    color: #374151;
                ">
                    Thanks,<br>
                    <strong>The SkillSwap SA Team</strong>
                </p>

            </div>

            <!-- Footer -->
            <div style="
                padding: 22px 32px;
                background-color: #f9fafb;
                border-top: 1px solid #e5e7eb;
                text-align: center;
            ">

                <p style="
                    margin: 0;
                    font-size: 12px;
                    color: #9ca3af;
                ">
                    © {DateTime.UtcNow.Year} SkillSwap SA. All rights reserved.
                </p>

                <p style="
                    margin: 8px 0 0;
                    font-size: 12px;
                    color: #9ca3af;
                ">
                    This is an automated message. Please do not reply to this email.
                </p>

            </div>

        </div>

    </body>
    </html>
    """
};



        using var smtp = new SmtpClient();

        await smtp.ConnectAsync(
            smtpHost,
            smtpPort,
            SecureSocketOptions.StartTls
        );

        await smtp.AuthenticateAsync(
            senderEmail,
            senderPassword
        );

        await smtp.SendAsync(message);

        await smtp.DisconnectAsync(true);
    }

    public async Task SendPasswordResetEmailAsync(
    string recipientEmail,
    string otpCode)
{
    var smtpHost = _configuration["EmailSettings:SmtpHost"] ?? "smtp.gmail.com";
    var smtpPort = int.Parse(
        _configuration["EmailSettings:SmtpPort"] ?? "587");
    var senderEmail = _configuration["EmailSettings:SenderEmail"] ?? "noreply@skillswap.co.za";
    var senderPassword = _configuration["EmailSettings:SenderPassword"] ?? string.Empty;

    var message = new MimeMessage();

    message.From.Add(
        new MailboxAddress("SkillSwap SA", senderEmail));

    message.To.Add(
        MailboxAddress.Parse(recipientEmail));

    message.Subject = "SkillSwap SA - Reset Your Password";

    message.Body = new TextPart("html")
    {
        Text = $"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Reset your SkillSwap SA password</title>
        </head>

        <body style="
            margin: 0;
            padding: 0;
            background-color: #f4f6f8;
            font-family: Arial, Helvetica, sans-serif;
            color: #1f2937;
        ">

            <div style="
                max-width: 600px;
                margin: 40px auto;
                background-color: #ffffff;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 18px rgba(0,0,0,0.08);
            ">

                <div style="
                    background-color: #12265f;
                    padding: 28px 32px;
                    text-align: center;
                ">
                    <h1 style="
                        margin: 0;
                        color: #ffffff;
                        font-size: 26px;
                        font-weight: 700;
                    ">
                        SkillSwap SA
                    </h1>

                    <p style="
                        margin: 8px 0 0;
                        color: #dbe4ff;
                        font-size: 14px;
                    ">
                        Share skills. Build connections.
                    </p>
                </div>

                <div style="padding: 40px 36px;">

                    <h2 style="
                        margin-top: 0;
                        font-size: 24px;
                        color: #111827;
                    ">
                        Reset your password
                    </h2>

                    <p style="
                        font-size: 16px;
                        line-height: 1.6;
                        color: #4b5563;
                    ">
                        We received a request to reset the password
                        for your SkillSwap SA account.
                    </p>

                    <p style="
                        font-size: 16px;
                        line-height: 1.6;
                        color: #4b5563;
                    ">
                        Use the verification code below to continue:
                    </p>

                    <div style="
                        margin: 30px 0;
                        padding: 24px;
                        background-color: #f3f6ff;
                        border: 1px solid #dbe4ff;
                        border-radius: 10px;
                        text-align: center;
                    ">

                        <p style="
                            margin: 0 0 10px;
                            font-size: 13px;
                            font-weight: 600;
                            color: #6b7280;
                            text-transform: uppercase;
                            letter-spacing: 1px;
                        ">
                            Password Reset Code
                        </p>

                        <div style="
                            font-size: 34px;
                            font-weight: 700;
                            letter-spacing: 8px;
                            color: #12265f;
                        ">
                            {otpCode}
                        </div>

                    </div>

                    <p style="
                        font-size: 14px;
                        line-height: 1.6;
                        color: #6b7280;
                    ">
                        This code will expire in
                        <strong>10 minutes</strong>.
                    </p>

                    <p style="
                        font-size: 14px;
                        line-height: 1.6;
                        color: #6b7280;
                    ">
                        If you did not request a password reset,
                        you can safely ignore this email.
                    </p>

                    <p style="
                        margin-top: 32px;
                        font-size: 15px;
                        line-height: 1.6;
                        color: #374151;
                    ">
                        Thanks,<br>
                        <strong>The SkillSwap SA Team</strong>
                    </p>

                </div>

                <div style="
                    padding: 22px 32px;
                    background-color: #f9fafb;
                    border-top: 1px solid #e5e7eb;
                    text-align: center;
                ">

                    <p style="
                        margin: 0;
                        font-size: 12px;
                        color: #9ca3af;
                    ">
                        © {DateTime.UtcNow.Year} SkillSwap SA.
                        All rights reserved.
                    </p>

                    <p style="
                        margin: 8px 0 0;
                        font-size: 12px;
                        color: #9ca3af;
                    ">
                        This is an automated message.
                        Please do not reply to this email.
                    </p>

                </div>

            </div>

        </body>
        </html>
        """
    };

    using var smtp = new SmtpClient();

    await smtp.ConnectAsync(
        smtpHost,
        smtpPort,
        SecureSocketOptions.StartTls);

    await smtp.AuthenticateAsync(
        senderEmail,
        senderPassword);

    await smtp.SendAsync(message);

    await smtp.DisconnectAsync(true);
}
}