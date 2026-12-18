import request from "supertest"
import app from "../../app.js"

export const getAuthToken = async () => {
    const name = Date.now()
    const password = "12345678"
    try {
        await request(app)
            .post("/api/auth/signup")
            .send({
                name,
                email: `${name}@email.com`,
                password,
                confirmPassword: password
            })

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: `${name}@email.com`,
                password
            })
        
        return response.body.accessToken
    } catch (error) {
        console.log(error)
        return
    }
}
