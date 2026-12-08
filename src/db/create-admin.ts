// Create an admin account, or promote an existing user to admin.
//
//   bun run admin:create --username lay --password "secret123" [--email lay@example.com] [--name "Lay"]
//   bun run admin:create --email you@example.com --password "secret123" --name "Your Name"
//   bun run admin:create --username lay          # promote an existing user
//
// Standalone (no Next.js imports) — Bun loads .env.local automatically.
import { randomUUID } from "node:crypto";
import { parseArgs } from "node:util";
import { hashPassword } from "better-auth/crypto";
import { eq, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { account, user } from "./auth-schema";

const { values: args } = parseArgs({
  options: {
    username: { type: "string" },
    email: { type: "string" },
    password: { type: "string" },
    name: { type: "string" },
  },
});

const username = args.username?.trim().toLowerCase();
// Better Auth requires an email on every user; without one we use a local placeholder.
const email = (args.email ?? (username ? `${username}@salecar.local` : "")).trim().toLowerCase();
if (!username && !email) {
  console.error('Usage: bun run admin:create --username <name> --password "<password>" [--email <email>] [--name "<Full name>"]');
  process.exit(1);
}
if (username && !/^[a-z0-9_.]{3,30}$/.test(username)) {
  console.error("Username must be 3–30 characters: letters, numbers, underscore or dot.");
  process.exit(1);
}

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const client = postgres(url, { max: 1 });
const db = drizzle(client);

try {
  const [existing] = await db
    .select()
    .from(user)
    .where(username ? or(eq(user.username, username), eq(user.email, email)) : eq(user.email, email));

  if (existing) {
    await db.update(user).set({ role: "admin" }).where(eq(user.id, existing.id));
    console.log(`${existing.username ?? existing.email} is now an admin.`);
  } else if (!args.password || args.password.length < 8) {
    console.error("New account: give --password with at least 8 characters.");
    process.exitCode = 1;
  } else {
    const id = randomUUID();
    await db.transaction(async (tx) => {
      await tx.insert(user).values({
        id,
        email,
        name: args.name ?? args.username ?? "Admin",
        username: username ?? null,
        displayUsername: args.username?.trim() ?? null,
        emailVerified: true,
        role: "admin",
      });
      // Same shape Better Auth uses for email + password accounts
      await tx.insert(account).values({
        id: randomUUID(),
        userId: id,
        accountId: id,
        providerId: "credential",
        password: await hashPassword(args.password!),
      });
    });
    console.log(`Created admin ${username ?? email}.`);
  }
} finally {
  await client.end();
}
