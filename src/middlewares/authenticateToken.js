import jwt from "jsonwebtoken"

export const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers.authorization
    const token = authHeader && authHeader.split(" ")[1]
    if(!token) return res.sendStatus(401)

    try {
        const user = jwt.verify(token, process.env.SECRET_KEY)
        req.user = user
        next()
    } catch (error) {
        res.status(403).json({ message: "You do not have access to this resource" })
    }
}
