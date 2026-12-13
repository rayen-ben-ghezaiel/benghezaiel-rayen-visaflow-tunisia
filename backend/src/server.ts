import { PrismaClient } from '@prisma/client';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { PrismaUserStore } from './modules/auth/user.store';
import { PrismaCountryStore } from './modules/countries/country.store';
import { PrismaVisaTypeStore } from './modules/visa-types/visa-type.store';

const env = loadEnv();
const prisma = new PrismaClient();

const app = createApp({
  userStore: new PrismaUserStore(prisma),
  countryStore: new PrismaCountryStore(prisma),
  visaTypeStore: new PrismaVisaTypeStore(prisma),
  jwt: { secret: env.JWT_SECRET, expiresIn: env.JWT_EXPIRES_IN },
});

app.listen(env.API_PORT, () => {
  console.log(`VisaFlow API listening on port ${env.API_PORT}`);
  console.log(`Swagger UI: http://localhost:${env.API_PORT}/api-docs`);
});
