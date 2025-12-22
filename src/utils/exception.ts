import { ZodError } from "zod";
import { FastifyReply } from "fastify";

export function handleError(reply: FastifyReply, error: unknown) {
    if (error instanceof ZodError) {
        return reply.status(400).send({
            message: "Ocorreu um erro",
            errors: error.format()
        });
    }
    console.error(error);
    return reply.status(500).send({ error: "Erro interno do servidor" });
}