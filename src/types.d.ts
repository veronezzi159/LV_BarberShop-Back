// types.d.ts
import "fastify";

declare module "fastify" {
  interface FastifyRequest {
    user: {
      id: string;
      name: string;
      phone: string;
      roles: string;
      active: boolean;
      token?: string | null; 
    };
  }
}