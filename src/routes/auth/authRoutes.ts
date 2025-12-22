import { FastifyInstance } from "fastify";
import { User } from '../../models/User';
import { signinSchema, signupSchema } from "../../schemas/authSchema";
import { phoneValidator } from "../../helpers/phoneHelper";
import { handleError } from "../../utils/exception";
import { generateAccessToken, generateRefreshToken, hashPassword } from "../../utils/auth";
import { compare } from "bcrypt";

export default async function authRoutes(app: FastifyInstance) {

    app.post("/sign-up", async (request, reply) => {
        try {
            const signUpRequest = signupSchema.parse(request.body);

            if (!phoneValidator.parse(signUpRequest.phone)) {
                return reply.status(400).send({ error: "Celular invalido" });
            }

            const userExist = await User.findOne({ phone: signUpRequest.phone }).exec();

            if (userExist) {
                return reply.status(400).send({ error: "Usuário já existe. Verifique o Telefone" });
            }

            const hashedPassword = await hashPassword(signUpRequest.password);

            const createUser = await User.create({
                name: signUpRequest.name,
                phone: signUpRequest.phone,
                password: hashedPassword,
                roles: ["customer"]
            });

            if (!createUser) {
                return reply.status(400).send({ error: "Erro durante criação de usuário" });
            }

            const token = generateAccessToken({
                phone: signUpRequest.phone,
                roles: ["customer"],
                name: signUpRequest.name,
            });

            generateRefreshToken({
                phone: signUpRequest.phone,
                roles: ["customer"],
                name: signUpRequest.name,
            });

            const userObj = createUser.toObject();
            const { password, ...user } = userObj;

            return reply.status(200).send({ token, message: "Usuário criado com sucesso.", user })
        } catch (error) {
            return handleError(reply, error);
        }
    })

    app.post("/sign-in", async (request, reply) => {
        try {
            const signinRequest = signinSchema.parse(request.body);

            const user = await User.findOne({ phone: signinRequest.phone }).exec();

            if (!user || !user.password || !(await compare(signinRequest.password, user.password))) {
                return reply.status(404).send({ message: "Credenciais inválidas." })
            }

            const token = generateAccessToken({
                phone: user.phone,
                roles: user.roles,
                name: user.name,
            });

            generateRefreshToken({
                phone: user.phone,
                roles: user.roles,
                name: user.name,
            });

            const userObj = user.toObject();
            const { password, ...login } = userObj;

            return reply.status(200).send({ token, message: "Usuário logado com sucesso.", user: login })
        } catch (error) {
            return handleError(reply, error);
        }
    })
}