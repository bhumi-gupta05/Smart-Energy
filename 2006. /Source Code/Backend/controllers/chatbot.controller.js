import chatbotService from '../services/chatbot.service.js';

export async function handleCommand(req, res) {
  const { command, userId } = req.body;

  try {
    const reply = await chatbotService.handleCommand(command, userId);
    return res.json({ reply });
  } catch (err) {
    console.error('Controller Error:', err);
    return res.status(500).json({
      reply: '⚠️ Error talking to chatbot. Please try again later.'
    });
  }
}
