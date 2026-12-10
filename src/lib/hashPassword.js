import bcrypt from "bcrypt"

export const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(process.env.SALT_ROUNDS || 10)  
    const hash = await bcrypt.hash(password, salt)
    return hash
}
