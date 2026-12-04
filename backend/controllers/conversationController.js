import Conversation from "../models/Conversation.js";

const allowedCategories = ["finance", "health", "career"];

export const createConversation = async (req, res) => {
    try {
        const { category } = req.body;

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Please select a valid chatbot category"
            });
        }

        const conversation = await Conversation.create({
            user: req.user._id,
            category,
            title: "New Chat",
            messages: []
        });

        res.status(201).json({
            message: "Conversation created successfully",
            conversation
        });

    } catch (error) {
        console.log("Create Conversation Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
};

export const getConversations = async (req, res) => {
    try {
        const conversations = await Conversation.find({
            user: req.user._id
        }).sort({ updatedAt: -1 });

        res.json({
            conversations
        });

    } catch (error) {
        console.log("Get Conversations Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
};

export const getConversation = async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        res.json({
            conversation
        });

    } catch (error) {
        console.log("Get Conversation Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
};

export const deleteConversation = async (req, res) => {
    try {
        const conversation = await Conversation.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        res.json({
            message: "Conversation deleted successfully"
        });

    } catch (error) {
        console.log("Delete Conversation Error:", error.message);

        res.status(500).json({
            message: error.message
        });
    }
};