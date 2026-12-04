import Conversation from "../models/Conversation.js";
import generateAIResponse from "../services/aiService.js";

const allowedCategories = ["finance", "health", "career"];

export const sendMessage = async (req, res) => {
    try {
        const { conversationId, message, category } = req.body;

        if (!conversationId || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "Conversation ID and message are required"
            });
        }

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Please select a valid chatbot category"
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

        if (conversation.category !== category) {
            return res.status(400).json({
                message: "Conversation category does not match. Please create a new chat."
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

        const recentMessages = conversation.messages.slice(-20).map((item) => ({
            role: item.role,
            content: item.content
        }));

        const aiResponse = await generateAIResponse(
            recentMessages,
            category
        );

        const aiMessage = {
            role: "assistant",
            content: aiResponse
        };

        conversation.messages.push(aiMessage);

        await conversation.save();

        const io = req.app.get("io");

        if (io) {
            io.to(conversation._id.toString()).emit("new-message", {
                conversationId: conversation._id.toString(),
                message: aiMessage
            });
        }

        return res.json({
            message: "Response generated successfully",
            userMessage,
            aiMessage,
            conversation
        });

    } catch (error) {
        console.log("Chat Controller Error:", error.message);

        return res.status(500).json({
            message: error.message || "Unable to generate AI response"
        });
    }
};