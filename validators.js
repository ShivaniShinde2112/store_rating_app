// Reusable express-validator chains for the app

const { body, query } = require('express-validator');

const nameValidator = body('name')
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be between 20 and 60 characters');

const addressValidator = body('address')
  .trim()
  .isLength({ min: 1, max: 400 })
  .withMessage('Address must be at most 400 characters');

const emailValidator = body('email')
  .trim()
  .isEmail()
  .withMessage('Must be a valid email address')
  .normalizeEmail();

const passwordValidator = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be 8-16 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'/]/)
  .withMessage('Password must contain at least one special character');

const ratingValidator = body('rating')
  .isInt({ min: 1, max: 5 })
  .withMessage('Rating must be an integer between 1 and 5');

const paginationValidators = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];

module.exports = {
  nameValidator,
  addressValidator,
  emailValidator,
  passwordValidator,
  ratingValidator,
  paginationValidators,
};
