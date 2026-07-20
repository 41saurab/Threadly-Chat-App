import dotenv from "dotenv";

dotenv.config({ quiet: true });

export const activationEmailTemplate = ({ fullName, otp, type = "register" }) => {
  const message = type === "resend" ? "Here is your new OTP to activate your account." : "Your account has been created successfully. Use the OTP below to activate it.";

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Activate Account</title>
  </head>

  <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Segoe UI,Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 12px;background:#f4f6f8;">
    <tr>
      <td align="center">

        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td align="center" style="padding:36px 24px;background:linear-gradient(135deg,#00f5d4,#38bdf8);">
              <div style="width:56px;height:56px;background:rgba(255,255,255,0.3);border-radius:50%;line-height:56px;text-align:center;font-size:26px;margin-bottom:14px;">
                ✉️
              </div>
              <h1 style="margin:0;color:#0f172a;font-size:22px;font-weight:700;">
                Activate Your Account
              </h1>
              <p style="margin:6px 0 0;color:#0f172a;font-size:13px;">
                Just one step left 🚀
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px 24px;color:#1f2937;">

              <p style="margin:0 0 8px;font-size:15px;">
                Hi <strong>${fullName}</strong>,
              </p>

              <p style="margin:0 0 24px;color:#6b7280;font-size:14px;line-height:1.6;">
                ${message}
                This code will expire in <strong style="color:#111827;">5 minutes</strong>.
              </p>

              <!-- OTP -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td align="center">
                    <div style="background:#f9fafb;border:1px dashed #00cfc8;border-radius:10px;padding:24px 12px;">
                      <p style="margin:0 0 8px;color:#0ea5e9;font-size:12px;letter-spacing:2px;text-transform:uppercase;">
                        Your OTP
                      </p>
                      <p style="margin:0;font-size:34px;font-weight:700;letter-spacing:10px;color:#00cfc8;font-family:Courier New,monospace;">
                        ${otp}
                      </p>
                      <p style="margin:10px 0 0;color:#9ca3af;font-size:12px;">
                        ⏱ Expires in 5 minutes
                      </p>
                    </div>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:18px 20px;background:#f1f5f9;">
              <p style="margin:0;color:#6b7280;font-size:12px;">
                If you didn’t request this, you can safely ignore this email.
              </p>
            </td>
          </tr>

        </table>

        <p style="margin:18px 0 0;color:#9ca3af;font-size:12px;">
          © ${new Date().getFullYear()} All rights reserved.
        </p>

      </td>
    </tr>
  </table>

  </body>
  </html>
  `;
};

export const forgotPasswordEmailTemplate = ({ email, fullName, token }) => {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}&email=${email}`;

  return `
      <!DOCTYPE html>
        <html>
          <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Reset Password</title>
          </head>

          <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Segoe UI,Arial,sans-serif;">

          <table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 12px;background:#f4f6f8;">
          <tr>
          <td align="center">

          <!-- Container -->
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
          <td align="center" style="padding:36px 24px;background:linear-gradient(135deg,#00f5d4,#38bdf8);">

          <div style="width:56px;height:56px;background:rgba(255,255,255,0.3);border-radius:50%;line-height:56px;text-align:center;font-size:26px;margin-bottom:14px;">
          🔐
          </div>

          <h1 style="margin:0;color:#0f172a;font-size:22px;font-weight:700;">
          Reset Your Password
          </h1>

          <p style="margin:6px 0 0;color:#0f172a;font-size:13px;">
          Secure password recovery request
          </p>

          </td>
          </tr>

          <!-- Body -->
          <tr>
          <td style="padding:28px 24px;color:#1f2937;">

          <p style="margin:0 0 8px;font-size:15px;">
          Hi <strong>${fullName}</strong>,
          </p>

          <p style="margin:0 0 18px;color:#6b7280;font-size:14px;line-height:1.6;">
          We received a request to reset your password.  
          Click the button below to create a new password. This link is valid for <strong style="color:#111827;">15 minutes</strong>.
          </p>

          <!-- CTA Button -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
          <tr>
          <td align="center">

          <a href="${resetLink}"
          style="display:inline-block;padding:12px 22px;background:#00cfc8;color:#ffffff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;">
          Reset Password
          </a>

          </td>
          </tr>
          </table>

          <!-- Fallback Link -->
          <div style="background:#f9fafb;border:1px dashed #00cfc8;border-radius:10px;padding:14px;font-size:12px;color:#6b7280;word-break:break-all;">
          If the button doesn’t work, copy and paste this link:<br><br>
          <a href="${resetLink}" style="color:#00cfc8;">
          ${resetLink}
          </a>
          </div>

          <p style="margin:18px 0 0;color:#6b7280;font-size:12px;line-height:1.6;">
          If you didn’t request this, you can safely ignore this email.  
          Your account remains secure.
          </p>

          </td>
          </tr>

          <!-- Footer -->
          <tr>
          <td align="center" style="padding:18px 20px;background:#f1f5f9;">
          <p style="margin:0;color:#6b7280;font-size:12px;">
          © ${new Date().getFullYear()} All rights reserved.
          </p>
          </td>
          </tr>

          </table>

          </td>
          </tr>
          </table>

          </body>
        </html>
      `;
};
