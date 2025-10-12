const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const GeminiService = require('../services/geminiService');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');

const router = express.Router();

// Get user's conversations
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const conversations = await Conversation.find({ 
      user_id: req.user.id, 
      is_active: true 
    })
    .populate('organization_id', 'name')
    .sort({ updatedAt: -1 })
    .lean();

    // Add message count and last message info to each conversation
    const conversationsWithStats = await Promise.all(
      conversations.map(async (conv) => {
        const messageStats = await Message.aggregate([
          { $match: { conversation_id: conv._id } },
          {
            $group: {
              _id: null,
              message_count: { $sum: 1 },
              last_message_at: { $max: '$createdAt' }
            }
          }
        ]);

        return {
          ...conv,
          id: conv._id,
          message_count: messageStats[0]?.message_count || 0,
          last_message_at: messageStats[0]?.last_message_at || conv.updatedAt
        };
      })
    );

    res.json({ conversations: conversationsWithStats });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new conversation
router.post('/conversations', authenticateToken, async (req, res) => {
  try {
    const { title, organizationId } = req.body;

    const conversation = new Conversation({
      user_id: req.user.id,
      organization_id: organizationId || null,
      title: title || 'New Conversation',
      is_active: true
    });

    await conversation.save();

    res.status(201).json({ 
      conversation: {
        ...conversation.toObject(),
        id: conversation._id
      }
    });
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
    const skip = (page - 1) * limit;

    // Verify conversation belongs to user
    const conversation = await Conversation.findOne({
      _id: id,
      user_id: req.user.id
    });

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const messages = await Message.find({ conversation_id: id })
      .sort({ createdAt: 1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    // Convert MongoDB _id to id for frontend compatibility
    const formattedMessages = messages.map(msg => ({
      ...msg,
      id: msg._id
    }));

    res.json({ messages: formattedMessages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Send message
router.post('/conversations/:id/messages', authenticateToken, async (req, res) => {
  const session = await Conversation.startSession();
  
  try {
    await session.withTransaction(async () => {
      const { id } = req.params;
      const { content, messageType = 'user' } = req.body;

      if (!content || content.trim().length === 0) {
        throw new Error('Message content is required');
      }

      // Verify conversation belongs to user
      const conversation = await Conversation.findOne({
        _id: id,
        user_id: req.user.id
      }).session(session);

      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Check if user has enough credits for AI response
      let creditsUsed = 0;
      if (messageType === 'user') {
        creditsUsed = Math.ceil(content.length / 10); // 1 credit per 10 characters
        
        const user = await User.findById(req.user.id).session(session);

        if (!user) {
          throw new Error('User not found');
        }

        if (user.credits < creditsUsed) {
          throw new Error('Insufficient credits');
        }
      }

      // Create message
      const message = new Message({
        conversation_id: id,
        user_id: req.user.id,
        content,
        message_type: messageType,
        credits_used: creditsUsed
      });

      await message.save({ session });

      // Update user credits if needed
      if (creditsUsed > 0) {
        await User.findByIdAndUpdate(
          req.user.id,
          { $inc: { credits: -creditsUsed } },
          { session }
        );

        // Record credit transaction
        const creditTransaction = new CreditTransaction({
          user_id: req.user.id,
          organization_id: conversation.organization_id,
          amount: creditsUsed,
          transaction_type: 'chat_message',
          description: 'Credit used for chat message',
          reference_id: message._id
        });

        await creditTransaction.save({ session });
      }

      // Emit message to socket room
      if (req.io) {
        req.io.to(`conversation_${id}`).emit('new_message', {
          ...message.toObject(),
          id: message._id
        });
      }

      res.status(201).json({ 
        message: {
          ...message.toObject(),
          id: message._id
        }
      });
    });
  } catch (error) {
    console.error('Send message error:', error);
    
    if (error.message === 'Message content is required') {
      res.status(400).json({ message: error.message });
    } else if (error.message === 'Conversation not found') {
      res.status(404).json({ message: error.message });
    } else if (error.message === 'User not found') {
      res.status(404).json({ message: error.message });
    } else if (error.message === 'Insufficient credits') {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  } finally {
    await session.endSession();
  }
});

// Generate AI response using Gemini
router.post('/conversations/:id/ai-response', authenticateToken, async (req, res) => {
  const session = await Conversation.startSession();
  
  try {
    await session.withTransaction(async () => {
      const { id } = req.params;

      // Verify conversation belongs to user
      const conversation = await Conversation.findOne({
        _id: id,
        user_id: req.user.id
      }).session(session);

      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Get the last user message
      const lastMessage = await Message.findOne({
        conversation_id: id,
        message_type: 'user'
      })
      .sort({ createdAt: -1 })
      .session(session);

      if (!lastMessage) {
        throw new Error('No user message found');
      }

      // Get conversation history for context
      const conversationHistory = await Message.find({
        conversation_id: id,
        createdAt: { $lt: lastMessage.createdAt }
      })
      .sort({ createdAt: 1 })
      .limit(10)
      .session(session);

      // Initialize Gemini service and generate response
      let aiResponse;
      let creditsUsed;
      
      try {
        const geminiService = new GeminiService();
        
        // Generate AI response using Gemini
        aiResponse = await geminiService.generateResponse(
          lastMessage.content, 
          conversationHistory
        );

        // Calculate credits based on actual token usage
        const creditInfo = await geminiService.calculateCredits(
          lastMessage.content, 
          aiResponse
        );
        creditsUsed = creditInfo.totalCredits;
      } catch (geminiError) {
        console.error('Gemini service error:', geminiError);
        
        // Provide fallback response when Gemini fails
        aiResponse = `I understand you said: "${lastMessage.content}". However, I'm currently unable to provide a full AI response due to a configuration issue with the AI service. Please check the API key configuration or contact support.`;
        
        // Use simple credit calculation for fallback
        creditsUsed = Math.ceil(lastMessage.content.length / 10);
      }

      // Check if user has enough credits
      const user = await User.findById(req.user.id).session(session);

      if (!user) {
        throw new Error('User not found');
      }

      if (user.credits < creditsUsed) {
        throw new Error('Insufficient credits');
      }

      // Create AI message
      const aiMessage = new Message({
        conversation_id: id,
        user_id: req.user.id,
        content: aiResponse,
        message_type: 'assistant',
        credits_used: creditsUsed
      });

      await aiMessage.save({ session });

      // Update user credits
      await User.findByIdAndUpdate(
        req.user.id,
        { $inc: { credits: -creditsUsed } },
        { session }
      );

      // Record credit transaction
      const creditTransaction = new CreditTransaction({
        user_id: req.user.id,
        organization_id: conversation.organization_id,
        amount: creditsUsed,
        transaction_type: 'ai_response',
        description: `Credit used for AI response (${aiResponse.includes('configuration issue') ? 'Fallback' : 'Gemini'})`,
        reference_id: aiMessage._id
      });

      await creditTransaction.save({ session });

      // Emit AI response to socket room
      if (req.io) {
        req.io.to(`conversation_${id}`).emit('new_message', {
          ...aiMessage.toObject(),
          id: aiMessage._id
        });
      }

      res.status(201).json({ 
        message: {
          ...aiMessage.toObject(),
          id: aiMessage._id
        }
      });
    });
  } catch (error) {
    console.error('AI response error:', error);
    
    if (error.message === 'Conversation not found') {
      res.status(404).json({ message: error.message });
    } else if (error.message === 'No user message found') {
      res.status(400).json({ message: error.message });
    } else if (error.message === 'User not found') {
      res.status(404).json({ message: error.message });
    } else if (error.message === 'Insufficient credits') {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Failed to generate AI response. Please try again.' });
    }
  } finally {
    await session.endSession();
  }
});


module.exports = router;

