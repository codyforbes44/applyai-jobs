import { z } from 'zod';
import { VALIDATION_RULES } from '@/config/constants';

/**
 * Centralized validation schemas using Zod
 * Single source of truth for all validation rules
 */

// Email validation
export const emailSchema = z.string()
  .trim()
  .email({ message: 'Invalid email format' })
  .max(VALIDATION_RULES.EMAIL_MAX_LENGTH, { message: `Email must be less than ${VALIDATION_RULES.EMAIL_MAX_LENGTH} characters` });

// Password validation
export const passwordSchema = z.string()
  .min(VALIDATION_RULES.PASSWORD_MIN_LENGTH, { message: `Password must be at least ${VALIDATION_RULES.PASSWORD_MIN_LENGTH} characters` })
  .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
  .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
  .regex(/\d/, { message: 'Password must contain at least one number' })
  .regex(/[!@#$%^&*(),.?":{}|<>]/, { message: 'Password must contain at least one special character' });

// Name validation
export const nameSchema = z.string()
  .trim()
  .nonempty({ message: 'Name cannot be empty' })
  .max(VALIDATION_RULES.NAME_MAX_LENGTH, { message: `Name must be less than ${VALIDATION_RULES.NAME_MAX_LENGTH} characters` });

// Phone validation
export const phoneSchema = z.string()
  .trim()
  .min(VALIDATION_RULES.PHONE_MIN_LENGTH, { message: `Phone must be at least ${VALIDATION_RULES.PHONE_MIN_LENGTH} digits` })
  .regex(/^[0-9+\-\s()]+$/, { message: 'Invalid phone number format' });

// Message validation
export const messageSchema = z.string()
  .trim()
  .nonempty({ message: 'Message cannot be empty' })
  .max(VALIDATION_RULES.MESSAGE_MAX_LENGTH, { message: `Message must be less than ${VALIDATION_RULES.MESSAGE_MAX_LENGTH} characters` });

/**
 * Validation helper functions
 */

export const validateEmail = (email: string) => {
  const result = emailSchema.safeParse(email);
  return {
    isValid: result.success,
    error: result.success ? null : result.error.errors[0].message
  };
};

export const validatePassword = (password: string) => {
  const result = passwordSchema.safeParse(password);
  return {
    isValid: result.success,
    errors: result.success ? [] : result.error.errors.map(e => e.message)
  };
};

export const validateName = (name: string) => {
  const result = nameSchema.safeParse(name);
  return {
    isValid: result.success,
    error: result.success ? null : result.error.errors[0].message
  };
};

export const validatePhone = (phone: string) => {
  const result = phoneSchema.safeParse(phone);
  return {
    isValid: result.success,
    error: result.success ? null : result.error.errors[0].message
  };
};
