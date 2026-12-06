import 'dotenv/config';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { betterAuth } from 'better-auth/minimal';
import { db } from '../lib/drizzle.ts';
import { account, user } from './schema.ts';
import * as schema from './schema.ts';

const ADMIN_EMAIL = 'music@maranathaptl.org';

function createSeedAuth() {
  const baseURL = process.env.ORIGIN;
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!baseURL || !secret) {
    throw new Error('ORIGIN and BETTER_AUTH_SECRET must be set to seed the admin user.');
  }

  return betterAuth({
    baseURL,
    secret,
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema
    }),
    emailAndPassword: { enabled: true }
  });
}

async function seedAdminUser() {
  const auth = createSeedAuth();

  console.log('Deleting all account and user data...');
  await db.delete(account);
  await db.delete(user);

  console.log('Applying seed...');
  await auth.api.signUpEmail({
    body: {
      email: ADMIN_EMAIL,
      name: 'Maranatha Admin',
      password: '1Corinthians16:22',
    }
  });
}

async function run() {
  try {
    await seedAdminUser();
    console.log(`Seeded admin user ${ADMIN_EMAIL}.`);
  } catch (error) {
    console.error('Failed to seed admin user:', error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

void run();