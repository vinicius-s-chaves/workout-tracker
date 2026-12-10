import { prisma } from "../lib/prisma.js"
import { hashPassword } from "../lib/hashPassword.js"

export const signup = async (req, res, next) => {
    const { name, email, password, confirmPassword } = req.body
    if(password !== confirmPassword) return res.status(400).json({ error: "passwords do not match" })

    const hash = await hashPassword(password)

    await prisma.user.create({
        data: {
            name,
            email,
            password: hash
        }
    })

    res.status(201).json({ message: "Account Created Successfully" })
}
