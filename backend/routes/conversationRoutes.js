import express from "express";
import auth from "../middleware/auth.js";

import {
    createConversation,
    getConversations,
    getConversation,
    deleteConversation
} from "../controllers/conversationController.js";

const router = express.Router();

router.use(auth);

router.post("/", createConversation);
router.get("/", getConversations);
router.get("/:id", getConversation);
router.delete("/:id", deleteConversation);

export default router;