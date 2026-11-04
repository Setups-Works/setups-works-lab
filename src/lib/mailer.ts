import nodemailer from "nodemailer";
import { getServerEnv } from "@/config/env";

function getTransporter() {
  const env = getServerEnv();
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    throw new Error("SMTP is not configured (SMTP_HOST, SMTP_USER, SMTP_PASS).");
  }
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const env = getServerEnv();
  const from = env.SMTP_FROM || `"Setups Works Lab" <${env.SMTP_USER}>`;
  await getTransporter().sendMail({
    from,
    to,
    subject,
    html,
  });
}
