import express from 'express';
import { handleCommand } from '../controllers/chatbot.controller.js';

const router = express.Router();

router.post('/', handleCommand);
  

export default router;
