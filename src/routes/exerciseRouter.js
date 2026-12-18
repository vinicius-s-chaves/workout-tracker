import { Router } from "express";
import {
    createExercise,
    deleteExercise,
    getExercise,
    listExercises,
    updateExercise
} from "../controllers/exerciseController.js";
import { testValidation, validateExercise, validateExerciseUpdate } from "../middlewares/validate.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";

const exerciseRouter = Router()

exerciseRouter.get("/", listExercises)
exerciseRouter.post("/", authenticateToken, validateExercise, testValidation, createExercise)
exerciseRouter.get("/:id", getExercise)
exerciseRouter.put("/:id", authenticateToken, validateExerciseUpdate, testValidation, updateExercise)
exerciseRouter.delete("/:id", authenticateToken, deleteExercise)

export { exerciseRouter }
