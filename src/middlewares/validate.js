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

export const testValidation = (req, res, next) => {
    const errors = validationResult(req)
    if(!errors.isEmpty()) return res.status(400).json(errors)
    next()
}
