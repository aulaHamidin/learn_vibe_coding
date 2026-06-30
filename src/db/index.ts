import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set in environment variables");
}

// Menggunakan connection pool agar lebih efisien dan mendukung konkurensi
export const poolConnection = mysql.createPool(databaseUrl);

export const db = drizzle({ client: poolConnection, schema, mode: "default" });

// Helper untuk graceful shutdown
export async function closePool() {
  console.log("Closing MySQL connection pool...");
  await poolConnection.end();
  console.log("MySQL connection pool closed.");
}
