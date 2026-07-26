import { reset } from 'drizzle-seed';
import { db } from '$lib/drizzle';
import * as schema from '$db/schema';

async function run() {
  await reset(db, schema);
}

run().then((_) => {
  console.log('Database reset completed successfully.');
}).catch((error) => {
  console.error('Error during resetting:', error);
});