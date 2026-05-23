/**
 * Seed the unique SUPER_ADMIN. SUPER_ADMIN cannot be created via /auth/register
 * nor promoted by anyone (not even another SUPER_ADMIN).
 *
 * Run with: npm run seed
 */
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";
import "dotenv/config";

const prisma = new PrismaClient();

function assertStrongPassword(pw: string) {
  // ≥12 chars, ≥1 uppercase, ≥1 lowercase, ≥1 digit, ≥1 symbol
  const ok =
    pw.length >= 12 &&
    /[A-Z]/.test(pw) &&
    /[a-z]/.test(pw) &&
    /[0-9]/.test(pw) &&
    /[^A-Za-z0-9]/.test(pw);
  if (!ok) {
    throw new Error(
      "ADMIN_PASSWORD trop faible : ≥12 caractères, majuscule, minuscule, chiffre, symbole requis.",
    );
  }
}

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const fullName = process.env.ADMIN_NAME ?? "Super Admin";

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis dans .env");
  }
  assertStrongPassword(password);

  // Enforce single SUPER_ADMIN.
  const existing = await prisma.user.findFirst({ where: { role: Role.SUPER_ADMIN } });
  if (existing && existing.email !== email.toLowerCase()) {
    throw new Error(
      `Un SUPER_ADMIN existe déjà (${existing.email}). Refus de créer un second.`,
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { role: Role.SUPER_ADMIN, isActive: true, password: passwordHash },
    create: {
      email: email.toLowerCase(),
      password: passwordHash,
      fullName,
      role: Role.SUPER_ADMIN,
    },
  });

  console.log(`✓ SUPER_ADMIN prêt : ${admin.email} (id=${admin.id})`);
}

main()
  .catch((e) => {
    console.error("✗ Seed échoué :", e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
