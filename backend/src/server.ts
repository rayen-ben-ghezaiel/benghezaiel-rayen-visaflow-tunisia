import { createApp } from './app';
import { loadEnv } from './config/env';

const env = loadEnv();
const app = createApp();

app.listen(env.API_PORT, () => {
  console.log(`VisaFlow API listening on port ${env.API_PORT}`);
  console.log(`Swagger UI: http://localhost:${env.API_PORT}/api-docs`);
});
