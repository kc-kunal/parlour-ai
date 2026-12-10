// Customer AI chat API route handle karta hai ({ phone, name, message })
import { Router } from 'express';
import { runParlourAgent } from '../ai/agent.js';

const router = Router();

// Customer message lekar Priya AI agent se reply return karta hai
router.post('/chat', async (req, res) => {
  try {
    const { phone, name, message } = req.body;
    if (!phone || !String(phone).trim()) {
      return res.status(400).json({ error: 'Phone number zaroori hai' });
    }
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message zaroori hai' });
    }

    const result = await runParlourAgent({
      phone: String(phone).trim(),
      name: String(name || 'Guest').trim(),
      message: String(message).trim(),
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({
      reply: 'Maaf kijiye, abhi thoda technical issue aa raha hai. Didi aapko jaldi call back karengi 🙏',
      needsOwner: true,
    });
  }
});

export default router;
