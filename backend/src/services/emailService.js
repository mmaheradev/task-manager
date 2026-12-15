import nodemailer from 'nodemailer';
import config from '../config/env.js';

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!config.smtp.host || !config.smtp.user || !config.smtp.pass) {
    console.info('[EmailService] SMTP not configured. Preview:', { to, subject, text });
    return { mocked: true };
  }

  const transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass,
    },
  });

  const info = await transporter.sendMail({
    from: `"${config.smtp.fromName}" <${config.smtp.fromEmail}>`,
    to,
    subject,
    text,
    html,
  });

  return info;
};
