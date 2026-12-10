import "dotenv/config"
import request from "supertest"
import { describe, it, expect, beforeAll, beforeEach } from "vitest"
import app from "../app.js"
import { prisma } from "../lib/prisma.js"

beforeAll(() => {
    process.env.NODE_ENV = "test"
})

beforeEach(async () => {
    await prisma.user.deleteMany()
})

describe("auth router", () => {
    describe("sign-up", () => {
        it("return 400 in case of bad request", async () => {
            const response = await request(app)
                .post("/api/auth/signup")
                .send({ name: "", email: "", password: "", confirmPassword: "" })
    
            expect(response.status).toBe(400)
            expect(response.body).toHaveProperty("errors")
            expect(response.body.errors).toHaveLength(8)
        })
    
        it("does not accept different passwords", async () => {
            const response = await request(app)
                .post("/api/auth/signup")
                .send({
                    name: `${Date.now()}`,
                    email: `${Date.now()}@email.com`,
                    password: "password 1",
                    confirmPassword: "password 2"
                })
    
            expect(response.status).toBe(400)
            expect(response.body).toHaveProperty("error")
        })
    
        it("returns success at sign-up", async () => {
            const response = await request(app)
                .post("/api/auth/signup")
                .send({
                    name: `${Date.now()}`,
                    email: `${Date.now()}@email.com`,
                    password: "password",
                    confirmPassword: "password"
                })
            
            expect(response.status).toBe(201)
            expect(response.body).toHaveProperty("message")
        })
    
        it("creates a new user on database", async () => {
            const user = {
                name: `${Date.now()}`,
                email: `${Date.now()}@email.com`,
                password: "password",
                confirmPassword: "password"
            }
    
            await request(app)
                .post("/api/auth/signup")
                .send(user)
    
            const newUser = await prisma.user.findUnique({ where: { email: user.email } })
    
            expect(newUser).toBeDefined()
            expect(newUser.name).toBe(user.name)
            expect(newUser.password).not.toBe(user.password)
        })
    })
    describe("login", () => {
        it("returns unauthorized in case of invalid credentials", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({ email: "wrongemail@email.com", password: "wrongpassword" })

            expect(response.status).toBe(401)
            expect(response.body).toHaveProperty("error")
        })

        it("returns a access token when login", async () => {
            const user = {
                name: `${Date.now()}`,
                email: `${Date.now()}@email.com`,
                password: "password",
                confirmPassword: "password"
            }

            await request(app)
                    .post("/api/auth/signup")
                    .send(user)

            const response = await request(app)
                .post("/api/auth/login")
                .send({ email: user.email, password: user.password })

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty("accessToken")
        })
    })
})
