import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import authRouter from './routes/auth';
import workdaysRouter from './routes/workdays';
import holidaysRouter from './routes/holidays';
import dashboardRouter from './routes/dashboard';
import reportsRouter from './routes/reports';
import backupRouter from './routes/backup';
import { setupSocket } from './socket';

dotenv.config();

const app = express();
const httpServer = createServer(app);

// Configuração do Socket.io
export const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
});

setupSocket(io);

// LIBERAÇÕES ESSENCIAIS
app.use(cors()); // Libera o acesso para o frontend
app.use(express.json()); // Ensina o servidor a ler os dados enviados

// REGISTRO DAS ROTAS (É aqui que o 404 morre!)
app.use('/api/auth', authRouter);
app.use('/api/workdays', workdaysRouter);
app.use('/api/holidays', holidaysRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/backup', backupRouter);

// Rota de teste
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});