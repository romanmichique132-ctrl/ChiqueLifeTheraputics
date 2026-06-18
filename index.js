/**
 * functions/index.js
 * Sends a notification email to the admin whenever a NEW Firebase Auth user is created.
 * This runs on Google's servers, so the mail credential is NEVER exposed in the browser.
 *
 * Deploy:  firebase deploy --only functions
 */
const functions = require("firebase-functions");
const nodemailer = require("nodemailer");

const ADMIN_EMAIL = "chiquelifetheraputics@gmail.com";

/**
 * Configure credentials WITHOUT hardcoding them, e.g.:
 *   firebase functions:config:set gmail.email="sender@gmail.com" gmail.pass="GMAIL_APP_PASSWORD"
 *
 * For Gmail you must use an "App Password" (Google Account → Security → App passwords),
 * not your normal login password. For higher volume / deliverability, prefer SendGrid.
 */
const GMAIL_USER = functions.config().gmail ? functions.config().gmail.email : process.env.GMAIL_USER;
const GMAIL_PASS = functions.config().gmail ? functions.config().gmail.pass  : process.env.GMAIL_PASS;

const transport = nodemailer.createTransport({
  service: "gmail",
  auth: { user: GMAIL_USER, pass: GMAIL_PASS }
});

exports.notifyNewUser = functions.auth.user().onCreate(async (user) => {
  const details = {
    email: user.email || "(phone-only account)",
    phone: user.phoneNumber || "n/a",
    uid: user.uid,
    timestamp: user.metadata.creationTime || new Date().toISOString()
  };

  const text =
    "A new account was created on the Chique Life Therapeutics portal.\n\n" +
    "Email:     " + details.email + "\n" +
    "Phone:     " + details.phone + "\n" +
    "User ID:   " + details.uid + "\n" +
    "Signed up: " + details.timestamp + "\n";

  try {
    await transport.sendMail({
      from: `"Chique Life Portal" <${GMAIL_USER}>`,
      to: ADMIN_EMAIL,
      subject: `New portal registration: ${details.email}`,
      text
    });
    console.log("Admin notified of new signup:", details.uid);
  } catch (err) {
    // Don't block account creation if mail fails; just log it.
    console.error("Failed to send signup notification:", err);
  }
});
