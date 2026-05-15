const transporter = require("../config/mailer");

const FROM = process.env.MAIL_FROM || "no-reply@alumni-api.com";

const isMailConfigured = () => {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;
  return Boolean(user && pass && user !== "your_mail_user" && pass !== "your_mail_pass");
};

const logLinkToConsole = (label, to, url) => {
  console.log("\n========== DEV EMAIL (SMTP not configured) ==========");
  console.log(`${label} for: ${to}`);
  console.log(`Link: ${url}`);
  console.log("=====================================================\n");
};

const sendVerificationEmail = async (to, verifyUrl) => {
  if (!isMailConfigured()) {
    logLinkToConsole("Verification email", to, verifyUrl);
    return;
  }
  await transporter.sendMail({
    from: FROM,
    to,
    subject: "Verify your Alumni Platform account",
    html: `
      <h2>Welcome to the Alumni Influencer Platform</h2>
      <p>Please verify your email address by clicking the link below. This link expires in 1 hour.</p>
      <p><a href="${verifyUrl}" style="background:#4f46e5;color:#fff;padding:10px 20px;text-decoration:none;border-radius:4px;">Verify Email</a></p>
      <p>Or copy this URL into your browser:</p>
      <p>${verifyUrl}</p>
      <p>If you did not register, you can ignore this email.</p>
    `,
  });
};

const sendPasswordResetEmail = async (to, resetUrl) => {
  if (!isMailConfigured()) {
    logLinkToConsole("Password reset email", to, resetUrl);
    return;
  }
  await transporter.sendMail({
    from: FROM,
    to,
    subject: "Reset your Alumni Platform password",
    html: `
      <h2>Password Reset Request</h2>
      <p>Click the link below to reset your password. This link expires in 1 hour.</p>
      <p><a href="${resetUrl}" style="background:#4f46e5;color:#fff;padding:10px 20px;text-decoration:none;border-radius:4px;">Reset Password</a></p>
      <p>Or copy this URL into your browser:</p>
      <p>${resetUrl}</p>
      <p>If you did not request a password reset, you can ignore this email.</p>
    `,
  });
};

const sendBidWonEmail = async (to, fullName, date) => {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: "Congratulations — you are Alumni of the Day!",
    html: `
      <h2>You won the bid!</h2>
      <p>Hi ${fullName},</p>
      <p>Your profile has been selected as the featured <strong>Alumni of the Day</strong> for <strong>${date}</strong>.</p>
      <p>Your profile will be visible to all students on the platform for the entire day.</p>
    `,
  });
};

const sendBidLostEmail = async (to, fullName, date) => {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: "Bid result — Alumni of the Day",
    html: `
      <h2>Bid result for ${date}</h2>
      <p>Hi ${fullName},</p>
      <p>Unfortunately your bid was not the highest for <strong>${date}</strong> and your profile was not selected as Alumni of the Day.</p>
      <p>You can place a higher bid next time to increase your chances.</p>
    `,
  });
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendBidWonEmail,
  sendBidLostEmail,
};
