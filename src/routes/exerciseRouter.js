import { Router } from "express";
import { createExercise, getExercise, listExercises } from "../controllers/exerciseController.js";
import { testValidation, validateExercise } from "../middlewares/validate.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";

const exerciseRouter = Router()

exerciseRouter.get("/", listExercises)
exerciseRouter.post("/", validateExercise, testValidation, createExercise)
exerciseRouter.get("/:id", getExercise)

export { exerciseRouter }
