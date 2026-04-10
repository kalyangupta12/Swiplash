/**
 * Promote a Clerk user to ADMIN role in the database.
 * Usage: npx ts-node scripts/make-admin.ts <clerkUserId>
 * Get the Clerk User ID from: Clerk Dashboard → Users → click your user
 */

import 'dotenv/config';
import { prisma } from '@swiplash/db';

const clerkId = process.argv[2];

if (!clerkId) {
  console.error('Usage: npx ts-node scripts/make-admin.ts <clerkUserId>');
  process.exit(1);
}

async function main() {
  const user = await prisma.user.update({
    where: { clerkId },
    data: { role: 'ADMIN' },
  });
  console.log(`✅ Promoted ${user.email} to ADMIN`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
