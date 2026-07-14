import { z } from 'zod'

export const passwordRules = {
  minLength: 8,
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /[0-9]/,
  special: /[^A-Za-z0-9]/,
} as const

export const passwordSchema = z
  .string()
  .min(passwordRules.minLength, 'Password must be at least 8 characters')
  .regex(passwordRules.uppercase, 'Include at least one uppercase letter')
  .regex(passwordRules.lowercase, 'Include at least one lowercase letter')
  .regex(passwordRules.number, 'Include at least one number')
  .regex(passwordRules.special, 'Include at least one special character')

export const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
})

export const registerSchema = z
  .object({
    firstName: z.string().min(2, 'First name is required'),
    lastName: z.string().min(2, 'Last name is required'),
    email: z.email('Enter a valid email address'),
    mobile: z
      .string()
      .min(10, 'Enter a valid mobile number')
      .regex(/^[+]?[\d\s()-]{10,20}$/, 'Enter a valid mobile number'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your password'),
    acceptTerms: z.boolean().refine((value) => value, {
      message: 'You must accept the terms',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email address'),
})

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'Enter the 6-digit code')
    .regex(/^\d{6}$/, 'OTP must be 6 digits'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>
export type OtpFormValues = z.infer<typeof otpSchema>

export function getPasswordStrengthChecks(password: string) {
  return [
    {
      id: 'length',
      label: 'At least 8 characters',
      met: password.length >= passwordRules.minLength,
    },
    {
      id: 'uppercase',
      label: 'One uppercase letter',
      met: passwordRules.uppercase.test(password),
    },
    {
      id: 'lowercase',
      label: 'One lowercase letter',
      met: passwordRules.lowercase.test(password),
    },
    {
      id: 'number',
      label: 'One number',
      met: passwordRules.number.test(password),
    },
    {
      id: 'special',
      label: 'One special character',
      met: passwordRules.special.test(password),
    },
  ] as const
}

/** Alias used by PasswordStrength UI */
export const getPasswordChecks = getPasswordStrengthChecks

export function passwordStrengthScore(password: string): number {
  return getPasswordStrengthChecks(password).filter((check) => check.met).length
}
