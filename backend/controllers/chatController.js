import Conversation from "../models/Conversation.js";
import generateAIResponse from "../services/aiService.js";

export const sendMessage = async (req, res) => {
    try {
        const { conversationId, message } = req.body;

        if (!conversationId || !message || !message.trim()) {
            return res.status(400).json({
                message: "Conversation ID and message are required"
            });
        }

        const conversation = await Conversation.findOne({
            _id: conversationId,
            user: req.user._id
        });

        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        const userMessage = {
            role: "user",
            content: message.trim()
        };

        conversation.messages.push(userMessage);

        if (conversation.messages.length === 1) {
            conversation.title = message.trim().slice(0, 40);
        }

        await conversation.save();

        const recentMessages = conversation.messages.slice(-20).map(item => ({
            role: item.role,
            content: item.content
        }));

        const aiResponse = await generateAIResponse(recentMessages);

        conversation.messages.push({
            role: "assistant",
            content: aiResponse
        });

        await conversation.save();

        const io = req.app.get("io");

        io.to(conversation._id.toString()).emit("new-message", {
            conversationId: conversation._id,
            message: {
                role: "assistant",
                content: aiResponse
            }
        });

        res.json({
            message: "Response generated successfully",
            userMessage,
            aiMessage: {
                role: "assistant",
                content: aiResponse
            },
            conversation
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};