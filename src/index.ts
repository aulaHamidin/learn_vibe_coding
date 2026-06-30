import { cors } from "@elysiajs/cors";
import { Elysia, t } from "elysia";
import { closePool, db } from "./db";
import { users } from "./db/schema";

const port = process.env.PORT || 3000;

const app = new Elysia()
  .use(cors()) // Mengaktifkan CORS untuk integrasi frontend
  .onError(({ code, error, set }) => {
    // Global Error Handler: Mencegah stack trace mentah keluar dan memformat error ke JSON
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[Error] Code: ${code} | Message: ${errorMessage}`);

    // Tentukan HTTP Status Code
    if (code === "VALIDATION") {
      set.status = 400;
      return {
        success: false,
        error: "Validation Error",
        details: (error as { all?: unknown }).all, // mengambil detail validasi dari Elysia
      };
    }

    set.status = 500;
    return {
      success: false,
      error: "Internal Server Error",
      message: errorMessage,
    };
  })
  .get("/", () => ({
    success: true,
    message: "Welcome to Bun + Elysia + Drizzle + MySQL API",
  }))
  .post(
    "/users",
    async ({ body }) => {
      // Menyimpan data ke DB menggunakan Drizzle ORM
      const [result] = await db.insert(users).values({
        name: body.name,
        email: body.email,
      });

      return {
        success: true,
        message: "User created successfully",
        data: {
          id: result.insertId,
          name: body.name,
          email: body.email,
        },
      };
    },
    {
      // Validasi input menggunakan TypeBox built-in Elysia
      body: t.Object({
        name: t.String({
          minLength: 2,
          error: "Name must be at least 2 characters long",
        }),
        email: t.String({ format: "email", error: "Invalid email format" }),
      }),
    },
  )
  .listen(port);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);

// Graceful Shutdown Handler
const handleShutdown = async (signal: string) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);

  // Stop accepting new requests
  await app.stop();
  console.log("Elysia server stopped.");

  // Tutup pool koneksi database dengan bersih
  await closePool();

  console.log("Graceful shutdown complete.");
  process.exit(0);
};

// Menangkap signal shutdown dari OS atau PM2/Docker
process.on("SIGINT", () => handleShutdown("SIGINT"));
process.on("SIGTERM", () => handleShutdown("SIGTERM"));
