import Conversation from "../models/Conversation.js";

export const createConversation = async (req, res) => {
    try {
        const conversation = await Conversation.create({
            user: req.user._id,
            title: "New Chat",
            messages: []
        });

        res.status(201).json({
            message: "Conversation created successfully",
            conversation
        });

    } catch (error) {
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

        res.json({ conversations });

    } catch (error) {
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

        res.json({ conversation });

    } catch (error) {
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
        res.status(500).json({
            message: error.message
        });
    }
};