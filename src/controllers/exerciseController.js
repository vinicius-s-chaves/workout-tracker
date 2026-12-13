import { prisma } from "../lib/prisma.js";

export const listExercises = async (req, res, next) => {
    try {
        const exercises = await prisma.exercise.findMany()
        res.json(exercises)
    } catch (error) {
        next(error)
    }
}

export const createExercise = async (req, res, next) => {
    const { name, primaryMuscle, instructions } = req.body
    try {
        const muscle = await prisma.muscle.findUnique({ where: { name: primaryMuscle.toLowerCase() } })
        if(!muscle) return res.status(400).json({ message: "muscle does not exist in our database" })
        const newExercise = await prisma.exercise.create({
            data: {
                name,
                primaryMuscle: { connect: { id: muscle.id } },
                instructions,
            }
        })
        res.status(201).json({
            message: "Exercise Created Successfully",
            data: newExercise
        })
    } catch (error) {
        next(error)
    }
}
