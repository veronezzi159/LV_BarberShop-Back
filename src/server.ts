import dotenv from 'dotenv'
import Fastify from 'fastify';
import path from 'path';
import fastifyMultipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import cors from '@fastify/cors';
import { success } from 'zod';
import appointmentsRoutes from './routes/appointments/appointmentsRoutes'
import { connectDB } from './lib/mongodb';
import authRoutes from './routes/auth/authRoutes';

dotenv.config();

const app = Fastify({ logger: true })

app.register(cors, {
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
});

app.register(fastifyStatic, {
    root: path.join(__dirname, '..', 'public'),
    prefix: '/public/'
});

app.register(appointmentsRoutes, { prefix: '/api/v1/appointments' })
app.register(authRoutes, { prefix: '/api/v1/' })

const startServer = async () => {
    try {
        await connectDB();
        console.log(" Conexão com banco de dados estabelecida");
    } catch (error) {
        console.error(" Erro ao iniciar servidor:", error);
    }
        
};
startServer();

app.listen({
    port: 3009,
    host: '0.0.0.0',
}).then(() => {
    console.log(`🚀 HTTP server running on port ${3009}`)
})