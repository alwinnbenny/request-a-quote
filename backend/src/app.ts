import "dotenv/config";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { Prisma } from "../generated/prisma/client";
import requests, { InvalidInput } from "./request.routes";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "16kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/requests", requests);
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const handleError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof InvalidInput) {
    res.status(400).json({ error: err.message });
  } else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
    res.status(404).json({ error: "Request or quote not found" });
  } else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
    res.status(409).json({ error: "Cannot change a record with dependent records" });
  } else if ([400, 413, 415].includes(err.status)) {
    res.status(err.status).json({ error: "Invalid, unsupported or oversized request body" });
  } else {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

app.use(handleError);
export default app;
