import app from "./app";
import prisma from "./prisma";

async function start() {
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  await prisma.$queryRaw`SELECT 1`;
  const host = process.env.HOST || "127.0.0.1";
  const server = app.listen(port, host, () => {
    console.log(`Server listening on http://${host}:${port}`);
  });
  server.on("error", fail);

  function shutdown() {
    server.close(() => void prisma.$disconnect());
  }
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

async function fail(error: unknown) {
  console.error("Failed to start server", error);
  process.exitCode = 1;
  await prisma.$disconnect();
}

start().catch(fail);
