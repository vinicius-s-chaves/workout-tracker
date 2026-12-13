import { Router } from "express";
import { createExercise, listExercises } from "../controllers/exerciseController.js";
import { testValidation, validateExercise } from "../middlewares/validate.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";

const exerciseRouter = Router()

exerciseRouter.get("/", listExercises)
exerciseRouter.post("/", validateExercise, testValidation, createExercise)

export { exerciseRouter }
