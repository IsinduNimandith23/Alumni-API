const sendVerificationEmail = async (to, verifyUrl) => {
  console.log("\n=== VERIFICATION EMAIL ===");
  console.log("To:", to);
  console.log("Verify URL:", verifyUrl);
  console.log("==========================\n");
};

const sendPasswordResetEmail = async (to, resetUrl) => {
  console.log("\n=== PASSWORD RESET EMAIL ===");
  console.log("To:", to);
  console.log("Reset URL:", resetUrl);
  console.log("============================\n");
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
};