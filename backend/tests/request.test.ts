import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import app from "../src/app";
import prisma from "../src/prisma";

const api = request(app);
const base = "/api/requests";
after(() => prisma.$disconnect());

test("rejects invalid input", async () => {
  await api.get(base + "/abc").expect(400);
  await api.get(base + "?limit=0").expect(400);
  await api.post(base).type("json").send("{").expect(400);
  await api.post(base).send({ title: " " }).expect(400);
  await api.post(base + "/1/quotes").send({ amount: -1 }).expect(400);
  await api.post(base + "/1/quotes").send({ amount: "2.001" }).expect(400);
});

test("request and quote lifecycle", async () => {
  assert.ok(process.env.DATABASE_URL);
  const data = { title: " Test repair ", city: randomUUID(), category: "Repair", budget: "125.50" };
  const created = await api.post(base).send(data).expect(201);
  const id = created.body.id;
  assert.ok(Number.isInteger(id));
  const path = base + "/" + id;
  const quotes = path + "/quotes";
  try {
    assert.equal(created.body.title, "Test repair");
    const list = await api.get(base).query({ city: data.city, category: "repair" }).expect(200);
    assert.deepEqual(list.body.map((r: { id: number }) => r.id), [id]);
    await api.put(path).send({ ...data, budget: 150 }).expect(200);
    const first = await api.post(quotes).send({ amount: 100 }).expect(201);
    const second = await api.post(quotes).send({ amount: 80 }).expect(201);
    const detail = await api.get(path).expect(200);
    assert.equal(detail.body.budget, "150");
    assert.deepEqual(detail.body.quotes, [second.body, first.body]);
    await api.get(quotes).expect(200, detail.body.quotes);
    const url = quotes + "/" + first.body.id;
    await api.get(url).expect(200, first.body);
    await api.get(base + "/" + (id + 1) + "/quotes/" + first.body.id).expect(404);
    const updated = await api.put(url).send({ amount: "90.25" }).expect(200);
    assert.equal(updated.body.amount, "90.25");
    await api.delete(path).expect(409);
    await api.delete(url).expect(204);
    await api.delete(quotes + "/" + second.body.id).expect(204);
    await api.delete(path).expect(204);
    await api.get(path).expect(404);
    await api.post(quotes).send({ amount: 25 }).expect(404);
  } finally {
    await prisma.quote.deleteMany({ where: { requestId: id } });
    await prisma.request.deleteMany({ where: { id } });
  }
});

test("category-filtered summaries count quotes without returning quote records", async () => {
  const category = randomUUID();
  const row = await prisma.request.create({
    data: { title: "Count test", city: "Dubai", budget: 500, category,
      quotes: { create: [{ amount: 300 }, { amount: 400 }] } },
  });
  try {
    const result = await api.get(base).query({ category, summary: true }).expect(200);
    assert.deepEqual(result.body.map((item: { id: number }) => item.id), [row.id]);
    assert.equal(result.body[0]._count.quotes, 2);
    assert.equal(result.body[0].quotes, undefined);
    const categories = await api.get(base + "/categories").expect(200);
    assert.ok(categories.body.includes(category));
  } finally {
    await prisma.quote.deleteMany({ where: { requestId: row.id } });
    await prisma.request.delete({ where: { id: row.id } });
  }
});
