export const forgotPasswordTemplate = (otp: number) => `
<div style="font-family: 'Segoe UI', sans-serif; background: #f3f4f6; padding: 40px;">
  <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; padding: 30px; text-align: center; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
    <h1 style="color: #1e3a8a; font-size: 28px;">Forgot Password OTP</h1>
    <p style="color: #374151; font-size: 16px; margin: 10px 0;">Your OTP code for resetting your password is:</p>
    <div style="font-size: 36px; font-weight: bold; color: #ef4444; margin: 20px 0;">${otp}</div>
    <p style="color: #6b7280; font-size: 14px;">This OTP will expire in <strong>10 minutes</strong>.</p>
    <p style="color: #9ca3af; font-size: 12px;">If you did not request this, please ignore this email.</p>
    <hr style="margin: 30px 0; border-color: #e5e7eb;">
    <p style="color: #9ca3af; font-size: 12px;">
      Best Regards,<br/>
      <span style="font-weight: bold; color: #1e3a8a;">Nmbull Team</span><br/>
      <a href="mailto:support@nmbull.com" style="color: #1e3a8a; text-decoration: none; font-weight: bold;">Contact Support</a>
    </p>
  </div>
</div>
`;
