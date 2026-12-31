import dotenv from 'dotenv';
import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { adminUsers } from './schema.ts';

dotenv.config();

const email = (process.argv[2] ?? '').trim().toLowerCase();
const displayName = process.argv[3] ?? 'GI DIGITAL Administrator';

if (!email || !email.includes('@')) {
  console.error('Usage: npx tsx src/db/bootstrap-admin.ts <admin-email> [display-name]');
  process.exit(1);
}

async function main() {
  const existing = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);

  if (existing.length > 0) {
    const [updated] = await db
      .update(adminUsers)
      .set({ isActive: true, role: 'super_admin', displayName, updatedAt: new Date() })
      .where(eq(adminUsers.id, existing[0].id))
      .returning();
    console.log('Admin account updated:', updated.email, updated.role);
  } else {
    const [inserted] = await db
      .insert(adminUsers)
      .values({ email, displayName, role: 'super_admin', isActive: true })
      .returning();
    console.log('Admin account provisioned:', inserted.email, inserted.role);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('Bootstrap failed:', err);
  process.exit(1);
});
