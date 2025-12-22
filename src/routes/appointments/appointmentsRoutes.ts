import { FastifyInstance } from "fastify";
import { QRService } from '../../services/appointmentService/Appointments.service'
import { User } from '../../models/User';
import {userSchema, usersSchema} from '../../schemas/userSchema';

export default async function appointmentsRoutes(app: FastifyInstance) {

    //body
    app.post("/create", async (request, reply) => {

        const { phone } = request.body as { phone: string };

        if (phone) {
            const test = await QRService.generateAndSaveAppointment(phone);
            return reply.status(201).send({ success: test });
        } else {
            return reply.status(400).send({ success: "vai comprar!  " });
        }

    });

    //params
    app.put("/:kioskId", async (request, reply) => {
        const { kioskId } = request.params as { kioskId: string };
    });

    //query
    app.get("/", async (request, reply) => {
        try {
            const user = await User.find({}).exec();

            if (!user) {
                return reply.status(404).send({
                    message: "Nenhum usuário encontrado no MongoDB."
                });
            }

            return usersSchema.parse(user);
        } catch (error) {
            app.log.error(error);
            return reply.status(500).send({ error: "Erro ao conectar com o Mongo" });
        }
    });

}

