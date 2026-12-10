import "dotenv/config"
import { prisma } from "../lib/prisma.js"
import { hashPassword } from "../lib/hashPassword.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

export const signup = async (req, res, next) => {
    try {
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
    } catch (error) {
        next(error)
    }
}

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body
    
        const user = await prisma.user.findUnique({ where: { email } })
        if(!user) return res.status(401).json({ error: "Invalid Credentials" })
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch) return res.status(401).json({ error: "Invalid Credentials" })
    
        const accessToken = jwt.sign({ name: user.name, email: user.email }, process.env.SECRET_KEY)
    
        res.json({ accessToken })
    } catch (error) {
        next(error)
    }
}
