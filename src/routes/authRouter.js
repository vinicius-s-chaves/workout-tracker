import { Router } from "express";
import { login, signup } from "../controllers/authController.js";
import { testValidation, validateLogin, validateUserCreation } from "../middlewares/validate.js"

const authRouter = Router()

authRouter.post("/signup", validateUserCreation, testValidation, signup)
authRouter.post("/login", validateLogin, testValidation, login)

export { authRouter }
