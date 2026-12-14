import "dotenv/config"
import request from "supertest"
import { describe, it, expect, beforeAll, beforeEach } from "vitest"
import app from "../app.js"
import { prisma } from "../lib/prisma.js"
import { populateMuscles } from "../prisma/seed.js"

beforeAll(async() => {
    process.env.NODE_ENV = "test"
    await prisma.exercise.deleteMany()
    await prisma.muscle.deleteMany()
    await populateMuscles()
})

beforeEach(async () => {
    await prisma.exercise.deleteMany()
})

describe("exercise router", () => {
    describe("GET /api/exercises", () => {
        it("list all exercises", async () => {
            const muscle = await prisma.muscle.findUnique({ where: { name: "chest" } })
            await prisma.exercise.createMany({
                data: [
                    { name: `${Date.now()}`, primaryMuscleId: muscle.id},
                    { name: `${Date.now()}2`, primaryMuscleId: muscle.id }
                ]
            })

            const response = await request(app).get("/api/exercises")

            expect(response.status).toBe(200)
            expect(response.body).toHaveLength(2)
        })
    })

    describe("POST /api/exercises", () => {
        it("return 201 created and exercise info", async () => {
            const response = await request(app)
                .post("/api/exercises")
                .send({
                    name: "chest press",
                    primaryMuscle: "chest",
                    instructions: "lorem impsum dolor sit amet"
                })

            expect(response.status).toBe(201)
            expect(response.body).toHaveProperty("data")
            expect(response.body.data).toHaveProperty("name")
            expect(response.body.data).toHaveProperty("primaryMuscleId")
            expect(response.body.data).toHaveProperty("instructions")
        })

        it("creates a new exercise on database", async () => {
            await request(app)
                .post("/api/exercises")
                .send({
                    name: "chest press",
                    primaryMuscle: "chest",
                    instructions: "lorem impsum dolor sit amet"
                })

            const exercise = await prisma.exercise.findFirst({ where: { name: "chest press" } })

            expect(exercise).toBeDefined()
            expect(exercise.primaryMuscleId).toBeDefined()
            expect(exercise.name).toBe("chest press")
            expect(exercise.instructions).toBe("lorem impsum dolor sit amet")
        })
    })

    describe("GET /api/exercises/:id", () => {
        it("return the exercise", async () => {
            const muscle = await prisma.muscle.findUnique({ where: { name: "chest" } })
            const exercise = await prisma.exercise.create({
                data: {
                    name: `${Date.now()}`, primaryMuscleId: muscle.id
                }
            })
            const response = await request(app).get(`/api/exercises/${exercise.id}`)

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty("name")
            expect(response.body).toHaveProperty("primaryMuscle")
            expect(response.body).toHaveProperty("instructions")
        })

        it("return 404 if the exercise does not exists", async () => {
            const response = await request(app).get("/api/exercises/unexistentexercise")

            expect(response.status).toBe(404)
            expect(response.body).toHaveProperty("message")
            expect(response.body.message).toBe("Exercise Not Found")
        })
    })
})
