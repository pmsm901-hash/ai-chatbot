
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Send, Menu, X, ArrowLeft } from "lucide-react";
import { io } from "socket.io-client";
import ChatSidebar from "../components/ChatSidebar";
import ChatMessage from "../components/ChatMessage";
import { apiRequest } from "../lib/api";

const categoryDetails = {
    finance: {
        title: "Finance Chatbot",
        description: "Ask questions about finance, savings and budgeting.",
        placeholder: "Ask a finance-related question..."
    },
    health: {
        title: "Health Chatbot",
        description: "Ask questions about general health and wellness.",
        placeholder: "Ask a health-related question..."
    },
    career: {
        title: "Career Chatbot",
        description: "Ask questions about jobs, resumes and interviews.",
        placeholder: "Ask a career-related question..."
    }
};

export default function Chat() {
    const router = useRouter();
    const category = router.query.category;

    const [conversations, setConversations] = useState([]);
    const [activeId, setActiveId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);

    const selectedCategory =
        typeof category === "string" ? category : "";

    const categoryInfo = categoryDetails[selectedCategory];

    useEffect(() => {
        if (!router.isReady) return;

        const allowedCategories = ["finance", "health", "career"];

        if (!allowedCategories.includes(selectedCategory)) {
            router.replace("/categories");
            return;
        }

        const token = localStorage.getItem("ai_chatbot_token");

        if (!token) {
            router.replace("/login");
            return;
        }

        loadConversations();

        const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
            auth: { token }
        });

        socketRef.current = socket;

        socket.on("new-message", (data) => {
            if (data.conversationId === activeId) {
                setMessages((previous) => {
                    const exists = previous.some(
                        (message) =>
                            message.role === data.message.role &&
                            message.content === data.message.content
                    );

                    if (exists) return previous;

                    return [...previous, data.message];
                });
            }
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [router.isReady, selectedCategory]);

    useEffect(() => {
        if (activeId && socketRef.current) {
            socketRef.current.emit("join-conversation", activeId);
        }
    }, [activeId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    const loadConversations = async () => {
        try {
            setError("");

            const data = await apiRequest("/conversations");

            const categoryConversations =
                (data.conversations || []).filter(
                    (conversation) =>
                        conversation.category === selectedCategory
                );

            setConversations(categoryConversations);

            if (categoryConversations.length > 0) {
                await openConversation(categoryConversations[0]._id);
            } else {
                setActiveId(null);
                setMessages([]);
            }
        } catch (error) {
            setError(error.message);
        }
    };

    const openConversation = async (id) => {
        try {
            setError("");

            const data = await apiRequest(`/conversations/${id}`);

            if (data.conversation.category !== selectedCategory) {
                setError("This conversation belongs to another chatbot category.");
                return;
            }

            setActiveId(id);
            setMessages(data.conversation.messages || []);
            setSidebarOpen(false);
        } catch (error) {
            setError(error.message);
        }
    };

    const createNewChat = async () => {
        try {
            setError("");

            const data = await apiRequest(
                "/conversations",
                "POST",
                {
                    category: selectedCategory
                }
            );

            const conversation = data.conversation;

            setConversations((previous) => [
                conversation,
                ...previous
            ]);

            setActiveId(conversation._id);
            setMessages([]);
            setSidebarOpen(false);
        } catch (error) {
            setError(error.message);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!input.trim() || loading) return;

        if (!selectedCategory || !categoryInfo) {
            setError("Please select a valid chatbot category.");
            return;
        }

        let conversationId = activeId;

        try {
            setError("");

            if (!conversationId) {
                const data = await apiRequest(
                    "/conversations",
                    "POST",
                    {
                        category: selectedCategory
                    }
                );

                conversationId = data.conversation._id;

                setActiveId(conversationId);

                setConversations((previous) => [
                    data.conversation,
                    ...previous
                ]);
            }

            const userText = input.trim();

            setInput("");
            setLoading(true);

            setMessages((previous) => [
                ...previous,
                {
                    role: "user",
                    content: userText
                }
            ]);

            const data = await apiRequest(
                "/chat/send",
                "POST",
                {
                    conversationId,
                    message: userText,
                    category: selectedCategory
                }
            );

            setMessages((previous) => {
                const alreadyAdded = previous.some(
                    (message) =>
                        message.role === "assistant" &&
                        message.content === data.aiMessage.content
                );

                if (alreadyAdded) return previous;

                return [...previous, data.aiMessage];
            });

            setConversations((previous) =>
                previous.map((conversation) =>
                    conversation._id === conversationId
                        ? data.conversation
                        : conversation
                )
            );
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("ai_chatbot_token");
        router.replace("/login");
    };

    if (!router.isReady || !categoryInfo) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                Loading chatbot...
            </div>
        );
    }

    return (
        <div className="flex h-screen overflow-hidden bg-white">

            {sidebarOpen && (
                <div className="hidden md:block">
                    <ChatSidebar
                        conversations={conversations}
                        activeId={activeId}
                        onSelect={openConversation}
                        onNewChat={createNewChat}
                        onLogout={handleLogout}
                    />
                </div>
            )}

            {sidebarOpen && (
                <div className="fixed inset-0 z-20 md:hidden">
                    <div
                        className="absolute inset-0 bg-black/50"
                        onClick={() => setSidebarOpen(false)}
                    />

                    <div className="relative h-full w-72">
                        <ChatSidebar
                            conversations={conversations}
                            activeId={activeId}
                            onSelect={openConversation}
                            onNewChat={createNewChat}
                            onLogout={handleLogout}
                        />
                    </div>
                </div>
            )}

            <main className="flex min-w-0 flex-1 flex-col">

                <header className="flex items-center gap-3 border-b p-4">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="rounded-lg p-2 hover:bg-gray-100"
                    >
                        {sidebarOpen ? (
                            <X size={22} />
                        ) : (
                            <Menu size={22} />
                        )}
                    </button>

                    <div className="min-w-0 flex-1">
                        <h2 className="text-lg font-semibold text-gray-800">
                            {categoryInfo.title}
                        </h2>

                        <p className="text-sm text-gray-500">
                            {categoryInfo.description}
                        </p>
                    </div>

                    <button
                        onClick={() => router.push("/categories")}
                        className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                        <ArrowLeft size={16} />
                        Categories
                    </button>
                </header>

                <section className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="mx-auto max-w-3xl">

                        {messages.length === 0 && (
                            <div className="mt-24 text-center">
                                <h1 className="mb-3 text-3xl font-bold text-gray-800">
                                    Welcome to {categoryInfo.title}
                                </h1>

                                <p className="text-gray-500">
                                    {categoryInfo.description}
                                </p>
                            </div>
                        )}

                        {messages.map((message, index) => (
                            <ChatMessage
                                key={index}
                                message={message}
                            />
                        ))}

                        {loading && (
                            <p className="mb-5 text-gray-500">
                                AI is thinking...
                            </p>
                        )}

                        {error && (
                            <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-600">
                                {error}
                            </p>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </section>

                <footer className="border-t p-4">
                    <form
                        onSubmit={sendMessage}
                        className="mx-auto flex max-w-3xl items-center gap-3 rounded-xl border bg-white p-2 shadow-sm"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={categoryInfo.placeholder}
                            className="flex-1 p-3 text-gray-800 outline-none"
                        />

                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="rounded-lg bg-blue-600 p-3 text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            <Send size={20} />
                        </button>
                    </form>

                    <p className="mt-2 text-center text-xs text-gray-400">
                        This chatbot only answers {selectedCategory}-related questions.
                        AI responses may not always be accurate.
                    </p>
                </footer>

            </main>
        </div>
    );
}
