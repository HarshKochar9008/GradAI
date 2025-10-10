const express = require('express');
const { query, transaction } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user's conversations
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const result = await query(`
      SELECT c.*, 
             COUNT(m.id) as message_count,
             MAX(m.created_at) as last_message_at
      FROM conversations c
      LEFT JOIN messages m ON c.id = m.conversation_id
      WHERE c.user_id = $1 AND c.is_active = true
      GROUP BY c.id
      ORDER BY COALESCE(MAX(m.created_at), c.created_at) DESC
    `, [req.user.id]);

    res.json({ conversations: result.rows });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new conversation
router.post('/conversations', authenticateToken, async (req, res) => {
  try {
    const { title, organizationId } = req.body;

    const result = await query(`
      INSERT INTO conversations (user_id, organization_id, title)
      VALUES ($1, $2, $3)
      RETURNING *
    `, [req.user.id, organizationId, title || 'New Conversation']);

    res.status(201).json({ conversation: result.rows[0] });
  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get messages for a conversation
router.get('/conversations/:id/messages', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    // Verify conversation belongs to user
    const convResult = await query(
      'SELECT id FROM conversations WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (convResult.rows.length === 0) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const result = await query(`
      SELECT * FROM messages
      WHERE conversation_id = $1
      ORDER BY created_at ASC
      LIMIT $2 OFFSET $3
    `, [id, limit, offset]);

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Send message
router.post('/conversations/:id/messages', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { content, messageType = 'user' } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    // Verify conversation belongs to user
    const convResult = await query(
      'SELECT id, organization_id FROM conversations WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (convResult.rows.length === 0) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const conversation = convResult.rows[0];

    // Check if user has enough credits for AI response
    let creditsUsed = 0;
    if (messageType === 'user') {
      creditsUsed = Math.ceil(content.length / 10); // 1 credit per 10 characters
      
      const userResult = await query(
        'SELECT credits FROM users WHERE id = $1',
        [req.user.id]
      );

      if (userResult.rows.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }

      const userCredits = userResult.rows[0].credits;
      if (userCredits < creditsUsed) {
        return res.status(400).json({ message: 'Insufficient credits' });
      }
    }

    const result = await transaction(async (client) => {
      // Insert user message
      const messageResult = await client.query(`
        INSERT INTO messages (conversation_id, user_id, content, message_type, credits_used)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [id, req.user.id, content, messageType, creditsUsed]);

      // Update user credits
      if (creditsUsed > 0) {
        await client.query(
          'UPDATE users SET credits = credits - $1 WHERE id = $2',
          [creditsUsed, req.user.id]
        );

        // Record credit transaction
        await client.query(`
          INSERT INTO credit_transactions (user_id, organization_id, amount, transaction_type, description, reference_id)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [
          req.user.id,
          conversation.organization_id,
          creditsUsed,
          'chat_message',
          'Credit used for chat message',
          messageResult.rows[0].id
        ]);
      }

      return messageResult.rows[0];
    });

    // Emit message to socket room
    if (req.io) {
      req.io.to(`conversation_${id}`).emit('new_message', result);
    }

    res.status(201).json({ message: result });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Simulate AI response (placeholder for actual LLM integration)
router.post('/conversations/:id/ai-response', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Verify conversation belongs to user
    const convResult = await query(
      'SELECT id, organization_id FROM conversations WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (convResult.rows.length === 0) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const conversation = convResult.rows[0];

    // Get the last user message
    const lastMessageResult = await query(`
      SELECT content FROM messages 
      WHERE conversation_id = $1 AND message_type = 'user'
      ORDER BY created_at DESC 
      LIMIT 1
    `, [id]);

    if (lastMessageResult.rows.length === 0) {
      return res.status(400).json({ message: 'No user message found' });
    }

    const userMessage = lastMessageResult.rows[0].content;
    const creditsUsed = Math.ceil(userMessage.length / 5); // AI responses cost more

    // Check if user has enough credits
    const userResult = await query(
      'SELECT credits FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userCredits = userResult.rows[0].credits;
    if (userCredits < creditsUsed) {
      return res.status(400).json({ message: 'Insufficient credits' });
    }

    // Generate AI response (placeholder)
    const aiResponse = generateAIResponse(userMessage);

    const result = await transaction(async (client) => {
      // Insert AI message
      const messageResult = await client.query(`
        INSERT INTO messages (conversation_id, user_id, content, message_type, credits_used)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [id, req.user.id, aiResponse, 'ai', creditsUsed]);

      // Update user credits
      await client.query(
        'UPDATE users SET credits = credits - $1 WHERE id = $2',
        [creditsUsed, req.user.id]
      );

      // Record credit transaction
      await client.query(`
        INSERT INTO credit_transactions (user_id, organization_id, amount, transaction_type, description, reference_id)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [
        req.user.id,
        conversation.organization_id,
        creditsUsed,
        'ai_response',
        'Credit used for AI response',
        messageResult.rows[0].id
      ]);

      return messageResult.rows[0];
    });

    // Emit AI response to socket room
    if (req.io) {
      req.io.to(`conversation_${id}`).emit('new_message', result);
    }

    res.status(201).json({ message: result });
  } catch (error) {
    console.error('AI response error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Placeholder AI response generator
const generateAIResponse = (userMessage) => {
  const responses = [
    "I understand you're asking about that. Let me provide some insights...",
    "That's an interesting question. Based on my knowledge, here's what I can tell you...",
    "I'd be happy to help you with that. Here's my response...",
    "Thank you for your question. Let me break this down for you...",
    "That's a great point. Here's what I think about this topic..."
  ];
  
  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  return `${randomResponse}\n\nThis is a placeholder AI response. In a real implementation, this would connect to an actual LLM service like OpenAI, Anthropic, or a self-hosted model.`;
};

module.exports = router;

