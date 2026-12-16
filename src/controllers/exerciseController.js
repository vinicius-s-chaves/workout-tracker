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
        if(!muscle) return res.status(404).json({ message: "Muscle Not Found" })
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

export const getExercise = async (req, res, next) => {
    const { id } = req.params
    try {
        const exercise = await prisma.exercise.findUnique({
            where: { id },
            include: {
                primaryMuscle: true
            }
        })
        if(!exercise) return res.status(404).json({ message: "Exercise Not Found" })
        res.json(exercise)
    } catch (error) {
        next(error)
    }
}

export const updateExercise = async (req, res, next) => {
    const { id } = req.params
    const { name, primaryMuscle, instructions } = req.body
    try {
        const exercise = await prisma.exercise.findUnique({ where: { id } })
        if(!exercise) return res.status(404).json({ message: "Exercise Not Found" })

        const muscle = primaryMuscle ? 
            await prisma.muscle.findUnique({ where: { name: primaryMuscle.toLowerCase() } }) : 
            await prisma.muscle.findUnique({ where: { id: exercise.primaryMuscleId } })

        if(!muscle) return res.status(404).json({ message: "Muscle Not Found" })
    
        const updatedExercise = await prisma.exercise.update({
            where: { id },
            data: {
                name,
                primaryMuscle: { connect: { id: muscle.id } },
                instructions
            },
            include: { primaryMuscle: true }
        })

        res.json({
            message: "Exercise Updated Successfully",
            data: updatedExercise
        })
    } catch (error) {
        next(error)
    }
}

export const deleteExercise = async (req, res, next) => {
    const { id } = req.params
    try {
        const exercise = await prisma.exercise.findUnique({ where: { id } })
        if(!exercise) return res.status(404).json({ message: "Exercise Not Found" })

        await prisma.exercise.delete({ where: { id } })
        res.json({ message: "Exercise Deleted Successfully" })
    } catch (error) {
        next(error)
    }
}
