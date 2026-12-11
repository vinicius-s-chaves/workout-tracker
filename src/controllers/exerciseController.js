import { prisma } from "../lib/prisma.js";

export const listExercises = async (req, res, next) => {
    try {
        const exercises = await prisma.exercise.findMany()
        res.json(exercises)
    } catch (error) {
        next(error)
    }
}
