import { z } from 'zod';

export const phoneValidator = z.string()
    .transform((val) => val.replace(/\D/g, ''))
    .refine((val) => {
        const mobileRegex = /^[1-9]{2}9[0-9]{8}$/;
        return mobileRegex.test(val);
    }, {
        message: "Número inválido. Deve ser um celular com DDD (ex: 11999999999)."
    });