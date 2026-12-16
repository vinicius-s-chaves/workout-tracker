import { body, validationResult } from "express-validator";

const emptyErr = "is required"
const lengthErr = "must have at most"

export const validateUserCreation = [
    body("name")
        .trim()
        .notEmpty().withMessage(`name ${emptyErr}`)
        .isLength({ min: 1, max: 100 }).withMessage(`name ${lengthErr} 100 characters`),
    body("email")
        .trim()
        .notEmpty().withMessage(`email ${emptyErr}`)
        .isEmail().withMessage(`email must be valid`)
        .isLength({ min: 1, max: 100 }).withMessage(`email ${lengthErr} 100 characters`),
    body("password")
        .trim()
        .notEmpty().withMessage(`password ${lengthErr}`)
        .isLength({ min: 8, max: 50 }).withMessage(`password must have between 8 and 50 characters`),
    body("confirmPassword")
        .trim()
        .notEmpty().withMessage(`confirm password ${emptyErr}`)
]

export const validateLogin = [
    body("email")
        .trim()
        .notEmpty().withMessage(`email ${emptyErr}`)
        .isEmail().withMessage(`email must be valid`),
    body("password")
        .trim()
        .notEmpty().withMessage(`password ${lengthErr}`)
]

const validMuscles = ["chest", "back", "shoulders", "biceps", "triceps", "abs", "harmstrings", "quads", "glutes", "adductors", "calves"]

export const validateExercise = [
    body("name")
        .trim()
        .notEmpty().withMessage(`name ${emptyErr}`)
        .isLength({ min: 1, max: 100 }).withMessage(`name ${lengthErr} 100 characters`),
    body("primaryMuscle")
        .notEmpty().withMessage(`primary muscle ${emptyErr}`)
        .isIn(validMuscles).withMessage(`primary muscle must be ${validMuscles.join(" or ")}`),
    body("instructions")
        .optional()
        .trim()
        .matches(/^[A-Za-zÀ-ÿ\s]+$/).withMessage(`Instructions must only contain letters and spaces`)
        .isLength({ min: 1, max: 250 }).withMessage(`Instructions ${lengthErr} 250 characters`)
]

export const validateExerciseUpdate = [
    body("name")
        .trim()
        .optional()
        .isLength({ min: 1, max: 100 }).withMessage(`name ${lengthErr} 100 characters`),
    body("primaryMuscle")
        .optional()
        .isIn(validMuscles).withMessage(`primary muscle must be ${validMuscles.join(" or ")}`),
    body("instructions")
        .optional()
        .trim()
        .matches(/^[A-Za-zÀ-ÿ\s]+$/).withMessage(`Instructions must only contain letters and spaces`)
        .isLength({ min: 1, max: 250 }).withMessage(`Instructions ${lengthErr} 250 characters`)
]

export const testValidation = (req, res, next) => {
    const errors = validationResult(req)
    if(!errors.isEmpty()) return res.status(400).json(errors)
    next()
}
