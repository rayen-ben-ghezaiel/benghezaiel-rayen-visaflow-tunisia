import { PrismaClient } from '@prisma/client';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { PrismaUserStore } from './modules/auth/user.store';

const env = loadEnv();
const prisma = new PrismaClient();

const app = createApp({
  userStore: new PrismaUserStore(prisma),
  jwt: { secret: env.JWT_SECRET, expiresIn: env.JWT_EXPIRES_IN },
});

app.listen(env.API_PORT, () => {
  console.log(`VisaFlow API listening on port ${env.API_PORT}`);
  console.log(`Swagger UI: http://localhost:${env.API_PORT}/api-docs`);
});
