import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import mysql from "mysql2/promise";
import "dotenv/config";

async function runMigration() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set in environment variables");
  }

  console.log("Starting database migrations...");

  // Gunakan koneksi single khusus untuk proses migrasi singkat
  const connection = await mysql.createConnection(databaseUrl);
  const db = drizzle({ client: connection });

  try {
    // Menjalankan semua file migrasi SQL di folder ./drizzle
    await migrate(db, { migrationsFolder: "./drizzle" });
    console.log("Migrations applied successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

runMigration();
