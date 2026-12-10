import { Router } from "express";
import { signup } from "../controllers/authController.js";
import { testValidation, validateUserCreation } from "../middlewares/validate.js"

const authRouter = Router()

authRouter.post("/signup", validateUserCreation, testValidation, signup)

export { authRouter }
