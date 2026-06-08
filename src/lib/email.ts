import { Resend } from "resend";

let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

const FROM_EMAIL = "The Reset <onboarding@resend.dev>";

export async function sendReminderEmail(to: string, name: string, dayNumber: number) {
  const resend = getResend();
  await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: `Day ${dayNumber} — Time to check in`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 32px; color: #343b2f;">
        <h1 style="font-size: 24px; margin-bottom: 8px;">Day ${dayNumber} of 30</h1>
        <p>Hey ${name || "there"},</p>
        <p>A quick reminder to log today's check-in. Even partial wins count — showing up is what matters.</p>
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/checkin"
           style="display: inline-block; background: #5e6a51; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 16px;">
          Check In Now
        </a>
        <p style="margin-top: 24px; font-size: 14px; color: #95a083;">— The Reset</p>
      </div>
    `,
  });
}

export async function sendReengagementEmail(to: string, name: string, dayNumber: number) {
  const resend = getResend();
  await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: "We noticed you've been away",
    html: `
      <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 32px; color: #343b2f;">
        <h1 style="font-size: 24px; margin-bottom: 8px;">Still in this?</h1>
        <p>Hey ${name || "there"},</p>
        <p>You're on Day ${dayNumber} and we haven't seen you in a couple of days. That's okay — progress isn't perfection.</p>
        <p>You can always pick back up. One check-in is all it takes.</p>
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}/checkin"
           style="display: inline-block; background: #5e6a51; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 16px;">
          Jump Back In
        </a>
        <p style="margin-top: 24px; font-size: 14px; color: #95a083;">— The Reset</p>
      </div>
    `,
  });
}

export async function sendCompletionEmail(
  to: string,
  name: string,
  totalScore: number,
  maxScore: number,
  streak: number,
  totalCheckins: number
) {
  const percentage = Math.round((totalScore / maxScore) * 100);
  const resend = getResend();
  await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: "You completed The Reset!",
    html: `
      <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 32px; color: #343b2f;">
        <h1 style="font-size: 28px; margin-bottom: 8px;">30 Days. Done.</h1>
        <p>Hey ${name || "there"},</p>
        <p>You just completed The Reset. Here's how you did:</p>
        <div style="background: #f6f7f4; padding: 20px; border-radius: 12px; margin: 20px 0;">
          <p style="margin: 8px 0;"><strong>Score:</strong> ${totalScore}/${maxScore} (${percentage}%)</p>
          <p style="margin: 8px 0;"><strong>Best Streak:</strong> ${streak} days</p>
          <p style="margin: 8px 0;"><strong>Check-ins:</strong> ${totalCheckins}/30</p>
        </div>
        <p>Whatever comes next, you proved you can do hard things for 30 days straight. That's yours to keep.</p>
        <p style="margin-top: 24px; font-size: 14px; color: #95a083;">— The Reset</p>
      </div>
    `,
  });
}
