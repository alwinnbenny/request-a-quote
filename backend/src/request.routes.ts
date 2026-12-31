import { Router, type Request } from "express";
import prisma from "./prisma";

const router = Router();

export class InvalidInput extends Error {}

function integer(value: unknown, field: string, max = 2147483647) {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value) || Number(value) > max) {
    throw new InvalidInput(`${field} must be an integer between 1 and ${max}`);
  }
  return Number(value);
}

function label(value: unknown, field: string) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 150 || value.includes("\0")) {
    throw new InvalidInput(`${field} must contain 1 to 150 characters`);
  }
  return value.trim();
}

function money(value: unknown, field: string) {
  if ((typeof value !== "string" && typeof value !== "number") ||
      !/^\d{1,8}(\.\d{1,2})?$/.test(String(value)) || Number(value) <= 0) {
    throw new InvalidInput(`${field} must be positive with up to 8 whole digits and 2 decimal places`);
  }
  return String(value);
}

function body(req: Request, allowed: string[]): Record<string, unknown> {
  const value = req.body;
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      !Object.keys(value).length || Object.keys(value).some(key => !allowed.includes(key))) {
    throw new InvalidInput(`Expected a JSON object with fields from: ${allowed.join(", ")}`);
  }
  return value;
}

function requestData(req: Request) {
  const data = body(req, ["title", "category", "budget", "city"]);
  return {
    title: label(data.title, "title"),
    category: label(data.category, "category"),
    city: label(data.city, "city"),
    budget: money(data.budget, "budget"),
  };
}

const include = { quotes: { orderBy: [{ amount: "asc" as const }, { id: "asc" as const }] } };

router.get("/categories", async (_req, res) => {
  const rows = await prisma.request.groupBy({ by: ["category"], orderBy: { category: "asc" } });
  const categories = new Map<string, string>();
  for (const { category } of rows) categories.set(category.toLowerCase(), category);
  res.json([...categories.values()]);
});

router.get("/", async (req, res) => {
  const { city, category, page = "1", limit = "25" } = req.query;
  const take = integer(limit, "limit", 100);
  const skip = (integer(page, "page", 1000000) - 1) * take;
  const rows = await prisma.request.findMany({
    where: {
      city: city === undefined ? undefined : { equals: label(city, "city"), mode: "insensitive" },
      category: category === undefined ? undefined : { equals: label(category, "category"), mode: "insensitive" },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip, take, include: req.query.summary === "true" ? { _count: { select: { quotes: true } } } : include,
  });
  res.json(rows);
});

router.post("/", async (req, res) => {
  const row = await prisma.request.create({ data: requestData(req), include });
  res.status(201).json(row);
});

router.get("/:id", async (req, res) => {
  const id = integer(req.params.id, "id");
  res.json(await prisma.request.findUniqueOrThrow({ where: { id }, include }));
});

router.put("/:id", async (req, res) => {
  const id = integer(req.params.id, "id");
  res.json(await prisma.request.update({ where: { id }, data: requestData(req), include }));
});

router.delete("/:id", async (req, res) => {
  const id = integer(req.params.id, "id");
  await prisma.request.delete({ where: { id } });
  res.sendStatus(204);
});

router.get("/:id/quotes", async (req, res) => {
  const id = integer(req.params.id, "id");
  const row = await prisma.request.findUniqueOrThrow({ where: { id }, select: include });
  res.json(row.quotes);
});

router.post("/:id/quotes", async (req, res) => {
  const requestId = integer(req.params.id, "id");
  const amount = money(body(req, ["amount"]).amount, "amount");
  const row = await prisma.quote.create({ data: { amount, request: { connect: { id: requestId } } } });
  res.status(201).json(row);
});

function quoteKey(params: { id: string; quoteId: string }) {
  return { requestId: integer(params.id, "id"), id: integer(params.quoteId, "quoteId") };
}

router.get("/:id/quotes/:quoteId", async (req, res) => {
  res.json(await prisma.quote.findUniqueOrThrow({ where: quoteKey(req.params) }));
});

router.put("/:id/quotes/:quoteId", async (req, res) => {
  const amount = money(body(req, ["amount"]).amount, "amount");
  res.json(await prisma.quote.update({ where: quoteKey(req.params), data: { amount } }));
});

router.delete("/:id/quotes/:quoteId", async (req, res) => {
  await prisma.quote.delete({ where: quoteKey(req.params) });
  res.sendStatus(204);
});

export default router;


