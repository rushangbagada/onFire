import twilio from "twilio";

// Mocking Twilio for the demo since we might not have real credentials,
// but providing the full implementation for production-ready state.

export const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

export async function sendSMS(to: string, body: string) {
  if (!twilioClient) {
    console.log(`[MOCK SMS] To: ${to} | Body: ${body}`);
    return;
  }

  try {
    await twilioClient.messages.create({
      body,
      from: process.env.TWILIO_FROM_NUMBER,
      to,
    });
    console.log(`[SMS] Sent to ${to}`);
  } catch (error) {
    console.error(`[SMS] Error sending to ${to}:`, error);
  }
}
