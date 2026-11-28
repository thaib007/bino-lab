export function mailIsConfigured() {
  return Boolean(
    (process.env.SMTP_USER && process.env.SMTP_PASS) || process.env.RESEND_API_KEY,
  );
}

export async function sendAuthCode(to: string, code: string, purpose: "register" | "login") {
  const subject =
    purpose === "register"
      ? "BigyanLab BD register code"
      : "BigyanLab BD login code";
  const text = [
    `Your BigyanLab code is ${code}.`,
    "It expires in 10 minutes.",
    "If you did not ask for this code, ignore this email.",
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #10b981;border-radius:16px">
      <h2 style="margin:0 0 8px;color:#0f172a">বিজ্ঞানাগার</h2>
      <p style="color:#334155">Use this code to ${purpose === "register" ? "create your account" : "log in"}.</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:700;color:#047857;margin:16px 0">${code}</p>
      <p style="color:#64748b;font-size:13px">The code expires in 10 minutes. If you did not ask for it, ignore this email.</p>
    </div>
  `;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const nodemailer = await import("nodemailer");
    const port = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `BigyanLab BD <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    });
    return;
  }

  if (process.env.RESEND_API_KEY) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.SMTP_FROM || "BigyanLab BD <onboarding@resend.dev>",
        to: [to],
        subject,
        text,
        html,
      }),
    });
    if (!response.ok) {
      throw new Error("Resend rejected the message");
    }
    return;
  }

  throw new Error("Email delivery is not configured");
}
