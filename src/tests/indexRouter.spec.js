import request from "supertest";
import { describe, it, expect } from "vitest";
import app from "../app.js"

describe("index router", () => {
    it("returns 404 if route does not exist", async () => {
        const response = await request(app).get("/nonexistentroute")

        expect(response.status).toBe(404)
        expect(response.body.message).toBe("Route Not Found")
    })
})
