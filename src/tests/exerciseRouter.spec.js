import "dotenv/config"
import request from "supertest"
import { describe, it, expect, beforeAll, beforeEach } from "vitest"
import app from "../app.js"
import { prisma } from "../lib/prisma.js"

beforeAll(() => {
    process.env.NODE_ENV = "test"
})

beforeEach(async () => {
    await prisma.exercise.deleteMany()
})

describe("exercise router", () => {
    it("list all exercises", async () => {
        const response = await request(app).get("/api/exercises")
        expect(response.status).toBe(200)
    })
})
