/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { registerAs } from '@nestjs/config';
import { envSchema } from './env-validation';

export const env = registerAs('env', () => {
  return envSchema.parse(process.env);
});
