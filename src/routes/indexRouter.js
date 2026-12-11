import { Router } from "express";
import { authRouter } from "./authRouter.js";
import { exerciseRouter } from "./exerciseRouter.js";

const indexRouter = Router()

indexRouter.use("/auth", authRouter)
indexRouter.use("/exercises", exerciseRouter)

export { indexRouter }
