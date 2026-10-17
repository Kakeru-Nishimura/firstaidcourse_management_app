import express from 'express';
import courseRouter from './routes/courseRouter';

const app = express();

app.use(express.json());
app.use('/api', courseRouter);

export default app;