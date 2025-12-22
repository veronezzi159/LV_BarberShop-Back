import { FastifyRequest, FastifyReply } from "fastify";
import { verifyAccessToken } from "../utils/auth";

export const authenticate = async (request: FastifyRequest, reply: FastifyReply) => {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return reply.status(401).send({ error: "Token não fornecido" });
  }

  const token = authHeader.split(" ")[1];
  const payload = verifyAccessToken(token);

  if (!payload) {
    return reply.status(401).send({ error: "Token inválido ou expirado" });
  }

  request.user.token = token;
};