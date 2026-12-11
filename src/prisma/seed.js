import { prisma } from "../lib/prisma.js"

export const populateMuscles = async () => {
    await prisma.muscle.createMany({
        data: [
            { name: "chest" },
            { name: "back" },
            { name: "shoulders" },
            { name: "biceps" },
            { name: "triceps" },
            { name: "abs" },
            { name: "harmstrings" },
            { name: "quads" },
            { name: "glutes" },
            { name: "adductors" },
            { name: "calves" }
        ]
    })
}
