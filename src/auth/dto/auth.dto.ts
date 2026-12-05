import { z } from 'zod'

export const registerSchema = z.object({
    companyName: z.string().min(2, 'Company Name must be atleast 2 characters'),
    name: z.string().min(2, 'User name must be atleast 2 characters'),
    email: z.string().email('Invalid Email Address'),
    password: z.string().min(8, 'Password must have atleast 8 characters')
})

export const loginSchema = z.object({
    email: z.string().email('Invalid Email Address'),
    password: z.string().min(1, 'Password is required')
})

export type RegisterDTO = z.infer<typeof registerSchema>
export type LoginDTO = z.infer<typeof loginSchema>