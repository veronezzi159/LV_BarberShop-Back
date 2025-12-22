import { z } from 'zod';

export const signupSchema = z.object({
    name: z.string({
    }).min(3, "O nome deve ter pelo menos 3 caracteres"),
    phone: z.string({
    }).min(10, "Telefone deve ter no mínimo 10 dígitos"),
    password: z.string({
    }).min(6, "A senha deve ter no mínimo 6 caracteres")
});

export type SignupInput = z.infer<typeof signupSchema>;

export const signinSchema = z.object({
    phone: z.string({
    }).min(10, "Telefone deve ter no mínimo 10 dígitos"),
    password: z.string({
    }).min(6, "A senha deve ter no mínimo 6 caracteres")
});

export type SigninInput = z.infer<typeof signupSchema>;