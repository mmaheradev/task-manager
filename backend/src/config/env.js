import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_CLIENT_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://taskmanager.devs.surf'
    : 'http://localhost:5173';

const rawClientUrl = process.env.CLIENT_URL || DEFAULT_CLIENT_URL;

const buildAllowedOrigins = () => {
  const origins = rawClientUrl
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean);

  origins.push('https://taskmanager.devs.surf', 'https://www.taskmanager.devs.surf');

  if (process.env.VERCEL_URL) {
    origins.push(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  return Array.from(new Set(origins));
};

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/growsync_tasks',
  jwtSecret: process.env.JWT_SECRET || 'growsync_dev_secret_change_in_production',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  clientUrl: rawClientUrl,
  allowedOrigins: buildAllowedOrigins(),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    fromEmail: process.env.FROM_EMAIL || 'noreply@taskmanager.devs.surf',
    fromName: process.env.FROM_NAME || 'GrowSync Tasks',
  },
};

export default config;
