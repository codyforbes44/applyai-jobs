/**
 * Validation rule interface
 */
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean;
  message?: string;
}

/**
 * Validation schema interface
 */
export interface ValidationSchema {
  [key: string]: ValidationRule;
}

/**
 * Validation result interface
 */
export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validate data against schema
 */
export const validate = (
  data: Record<string, any>,
  schema: ValidationSchema
): ValidationResult => {
  const errors: Record<string, string> = {};
  
  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    
    // Check required
    if (rules.required && (!value || value === '')) {
      errors[field] = rules.message || `${field} is required`;
      continue;
    }
    
    // Skip further validation if value is empty and not required
    if (!value && !rules.required) {
      continue;
    }
    
    // String validations
    if (value && typeof value === 'string') {
      if (rules.minLength && value.length < rules.minLength) {
        errors[field] = rules.message || `${field} must be at least ${rules.minLength} characters`;
      }
      
      if (rules.maxLength && value.length > rules.maxLength) {
        errors[field] = rules.message || `${field} must be at most ${rules.maxLength} characters`;
      }
      
      if (rules.pattern && !rules.pattern.test(value)) {
        errors[field] = rules.message || `${field} format is invalid`;
      }
    }
    
    // Custom validation
    if (rules.custom && value && !rules.custom(value)) {
      errors[field] = rules.message || `${field} validation failed`;
    }
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Common validation schemas
 */
export const commonSchemas = {
  email: {
    required: true,
    pattern: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
    maxLength: 255,
    message: 'Invalid email address'
  },
  phone: {
    required: true,
    pattern: /^\+?[1-9]\d{1,14}$/,
    message: 'Invalid phone number'
  },
  uuid: {
    required: true,
    pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    message: 'Invalid UUID format'
  },
  text: (minLength: number = 1, maxLength: number = 1000) => ({
    required: true,
    minLength,
    maxLength,
    message: `Text must be between ${minLength} and ${maxLength} characters`
  })
};
