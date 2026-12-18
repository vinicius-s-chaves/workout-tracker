import "dotenv/config"
import request from "supertest"
import { describe, it, expect, beforeAll, beforeEach } from "vitest"
import app from "../app.js"
import { prisma } from "../lib/prisma.js"
import { populateMuscles } from "../prisma/seed.js"
import { getAuthToken } from "./helpers/auth.js"

let token

beforeAll(async() => {
    process.env.NODE_ENV = "test"
    await prisma.exercise.deleteMany()
    await prisma.muscle.deleteMany()
    await populateMuscles()

    token = await getAuthToken()
})

beforeEach(async () => {
    await prisma.exercise.deleteMany()
})

const emptyErr = "is required"
const lengthErr = "must have at most"
const validMuscles = ["chest", "back", "shoulders", "biceps", "triceps", "abs", "harmstrings", "quads", "glutes", "adductors", "calves"]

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
        it("create a new exercise with all fields", async () => {
            const response = await request(app)
                .post("/api/exercises")
                .set({ authorization: `Bearer ${token}` })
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

        it("create a new exercise with only required fields", async () => {
            const response = await request(app)
                .post("/api/exercises")
                .set({ authorization: `Bearer ${token}` })
                .send({
                    name: "chest press",
                    primaryMuscle: "chest"
                })

            expect(response.status).toBe(201)
            expect(response.body).toHaveProperty("data")
            expect(response.body.data).toHaveProperty("name")
            expect(response.body.data).toHaveProperty("primaryMuscleId")
            expect(response.body.data).toHaveProperty("instructions")
        })

        it("return 401 when token is invalid", async () => {
            const response = await request(app)
                .post("/api/exercises")
                .set({ authorization: "invalidtoken"})

            expect(response.status).toBe(401)
        })

            describe("validation errors", () => {
                const validPayload = {
                    name: "chest press",
                    primaryMuscle: "chest",
                    instructions: "lorem ipsum dolor sit amet"
                }

                const invalidCases = [
                    {
                        scenario: "name is missing",
                        payload: { ...validPayload, name: null },
                        expectedMessage: `name ${emptyErr}`
                    },
                    {
                        scenario: "name is empty",
                        payload: { ...validPayload, name: "" },
                        expectedMessage: `name ${emptyErr}`
                    },
                    {
                        scenario: "name is only spaces",
                        payload: { ...validPayload, name: "    " },
                        expectedMessage: `name ${emptyErr}`
                    },
                    {
                        scenario: "name exceeds 100 characters",
                        payload: { ...validPayload, name: "a".repeat(101) },
                        expectedMessage: `name ${lengthErr} 100 characters`
                    },
                    {
                        scenario: "primaryMuscle is missing",
                        payload: { ...validPayload, primaryMuscle: null },
                        expectedMessage: `primary muscle ${emptyErr}`
                    },
                    {
                        scenario: "primaryMuscle is empty",
                        payload: { ...validPayload, primaryMuscle: "" },
                        expectedMessage: `primary muscle ${emptyErr}`
                    },
                    {
                        scenario: "primaryMuscle is not in validMuscles",
                        payload: { ...validPayload, primaryMuscle: "neck" },
                        expectedMessage: `primary muscle must be ${validMuscles.join(" or ")}`
                    },
                    {
                        scenario: "instructions is empty string",
                        payload: { ...validPayload, instructions: "" },
                        expectedMessage: "Instructions must only contain letters and spaces"
                    },
                    {
                        scenario: "instructions contains numbers",
                        payload: { ...validPayload, instructions: "3 sets of 12 reps" },
                        expectedMessage: "Instructions must only contain letters and spaces"
                    },
                    {
                        scenario: "instructions contains punctuation",
                        payload: { ...validPayload, instructions: "Keep back straight." },
                        expectedMessage: "Instructions must only contain letters and spaces"
                    },
                    {
                        scenario: "instructions exceeds 250 characters",
                        payload: { ...validPayload, instructions: "a".repeat(251) },
                        expectedMessage: `Instructions ${lengthErr} 250 characters`
                    }
                ]

                it.each(invalidCases)(
                    "returns 400 when $scenario",
                    async ({ payload, expectedMessage }) => {
                        const response = await request(app)
                            .post("/api/exercises")
                            .set({ authorization: `Bearer ${token}` })
                            .send(payload)

                        expect(response.status).toBe(400)
                        expect(JSON.stringify(response.body)).toContain(expectedMessage)
                    }
                )
            })
    })

    describe("GET /api/exercises/:id", () => {
        it("return the exercise", async () => {
            const muscle = await prisma.muscle.findUnique({ where: { name: "chest" } })
            const exercise = await prisma.exercise.create({
                data: {
                    name: "chest dips", primaryMuscleId: muscle.id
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

    describe("PUT /api/exercises/:id", () => {
        it("updates a existent exercise", async () => {
            const exercise = await request(app)
                .post("/api/exercises")
                .set({ authorization: `Bearer ${token}` })
                .send({
                    name: "chest press",
                    primaryMuscle: "chest",
                    instructions: "lorem impsum dolor sit amet"
                })

            const response = await request(app)
                .put(`/api/exercises/${exercise.body.data.id}`)
                .set({ authorization: `Bearer ${token}` })
                .send({
                    name: "pull over",
                    primaryMuscle: "back",
                    instructions: "lorem inpsum"
                })

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty("data")
            expect(response.body.data.name).toBe("pull over")
            expect(response.body.data.primaryMuscle.name).toBe("back")
            expect(response.body.data.instructions).toBe("lorem inpsum")
        })
        
        it("acepts any paramater as optional", async () => {
            const exercise = await request(app)
                .post("/api/exercises")
                .set({ authorization: `Bearer ${token}` })
                .send({
                    name: "chest press",
                    primaryMuscle: "chest",
                    instructions: "lorem impsum dolor sit amet"
                })
                
                const response = await request(app)
                .put(`/api/exercises/${exercise.body.data.id}`)
                .set({ authorization: `Bearer ${token}` })
                .send({})
                
                expect(response.status).toBe(200)
                expect(response.body).toHaveProperty("data")
                expect(response.body.data.name).toBe("chest press")
                expect(response.body.data.primaryMuscle.name).toBe("chest")
                expect(response.body.data.instructions).toBe("lorem impsum dolor sit amet")
            })
            
        it("return 404 if the exercise does not exist", async () => {
            const response = await request(app)
                .put("/api/exercises/nonexistentexercise")
                .set({ authorization: `Bearer ${token}` })
                .send({
                    name: "pull over",
                    primaryMuscle: "back",
                    instructions: "lorem inpsum"
                })
            
            expect(response.status).toBe(404)
            expect(response.body.message).toBe("Exercise Not Found")
        })

        it("return 401 when token is invalid", async () => {
            const exercise = await request(app)
                .post("/api/exercises")
                .set({ authorization: `Bearer ${token}` })
                .send({
                    name: "chest press",
                    primaryMuscle: "chest",
                    instructions: "lorem impsum dolor sit amet"
                })

            const response = await request(app)
                .put(`/api/exercises/${exercise.body.data.id}`)
                .set({ authorization: "invalidtoken"})

            expect(response.status).toBe(401)
        })

        describe("validation errors", () => {
            const invalidCases = [
                {
                    scenario: "name exceeds 100 characters",
                    payload: { name: "a".repeat(101) },
                    expectedMessage: `name ${lengthErr} 100 characters`
                },
                {
                    scenario: "primary muscle does not exists",
                    payload: { primaryMuscle: "neck" },
                    expectedMessage: `primary muscle must be ${validMuscles.join(" or ")}`
                },
                {
                    scenario: "instructions exceeds 250 characters",
                    payload: { instructions: "a".repeat(251) },
                    expectedMessage: `Instructions ${lengthErr} 250 characters`
                }
            ]

            it.each(invalidCases)(
                "returns 400 when $scenario",
                async ({ payload, expectedMessage }) => {
                    const exercise = await request(app)
                        .post("/api/exercises")
                        .set({ authorization: `Bearer ${token}` })
                        .send({
                            name: "chest press",
                            primaryMuscle: "chest",
                            instructions: "lorem impsum dolor sit amet"
                        })

                    const response = await request(app)
                        .put(`/api/exercises/${exercise.body.data.id}`)
                        .set({ authorization: `Bearer ${token}` })
                        .send(payload)

                    expect(response.status).toBe(400)
                    expect(JSON.stringify(response.body)).toContain(expectedMessage)
                }
            )
        })
    })

    describe("DELETE /api/exercises/:id", () => {
        it("deletes a exercise", async () => {
            const exercise = await request(app)
                        .post("/api/exercises")
                        .set({ authorization: `Bearer ${token}` })
                        .send({
                            name: "chest press",
                            primaryMuscle: "chest",
                            instructions: "lorem impsum dolor sit amet"
                        })
            
            const response = await request(app)
                .delete(`/api/exercises/${exercise.body.data.id}`)
                .set({ authorization: `Bearer ${token}` })

            expect(response.status).toBe(200)
            expect(response.body.message).toBe("Exercise Deleted Successfully")
        })

        it("returns 404 if exercise does not exist", async () => {
            const response = await request(app)
                .delete("/api/exercises/nonexistentexercise")
                .set({ authorization: `Bearer ${token}` })

            expect(response.status).toBe(404)
            expect(response.body.message).toBe("Exercise Not Found")
        })

        it("return 401 when token is invalid", async () => {
            const exercise = await request(app)
                .post("/api/exercises")
                .set({ authorization: `Bearer ${token}` })
                .send({
                    name: "chest press",
                    primaryMuscle: "chest",
                    instructions: "lorem impsum dolor sit amet"
                })

            const response = await request(app)
                .delete(`/api/exercises/${exercise.body.data.id}`)
                .set({ authorization: "invalidtoken"})

            expect(response.status).toBe(401)
        })
    })
})
