import { z } from 'zod';

export const userSchema = z.object({
    _id: z.custom((val) => {
        return typeof val === 'string' || (typeof val === 'object' && val !== null);
    }).transform((id) => String(id)),
    name: z.string({
    }).min(3, "O nome deve ter pelo menos 3 caracteres"),
    phone: z.string({
    }).min(10, "Telefone deve ter no mínimo 10 dígitos"),
    password: z.string({
    }).min(6, "A senha deve ter no mínimo 6 caracteres"),
    roles: z.string().default('customer').optional(),
    active: z.boolean().default(true).optional(),
    createdAt: z.date().optional()
});

export type UserInput = z.infer<typeof userSchema>;

export const usersSchema = z.array(userSchema)