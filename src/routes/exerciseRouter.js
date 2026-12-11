import { Router } from "express";
import { listExercises } from "../controllers/exerciseController.js";

const exerciseRouter = Router()

exerciseRouter.get("/", listExercises)

export { exerciseRouter }
