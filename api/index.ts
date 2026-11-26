import express from 'express';
import { registerRoutes } from '../server/routes.ts';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

registerRoutes(app);

export default app;
