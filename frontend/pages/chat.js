import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Send, Menu, X } from "lucide-react";
import { io } from "socket.io-client";
import ChatSidebar from "../components/chatSidebar";
import ChatMessage from "../components/chatMessage";
import { apiRequest } from "../lib/api";

export default function Chat() {
    const router = useRouter();

    const [conversations, setConversations] = useState([]);
    const [activeId, setActiveId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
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
                    const lastMessage = previous[previous.length - 1];

                    if (
                        lastMessage?.role === data.message.role &&
                        lastMessage?.content === data.message.content
                    ) {
                        return previous;
                    }

                    return [...previous, data.message];
                });
            }
        });

        return () => {
            socket.disconnect();
        };
    }, []);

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
            const data = await apiRequest("/conversations");

            setConversations(data.conversations);

            if (data.conversations.length > 0) {
                openConversation(data.conversations[0]._id);
            }
        } catch (error) {
            setError(error.message);
        }
    };

    const openConversation = async (id) => {
        try {
            const data = await apiRequest(`/conversations/${id}`);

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
                {}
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

        if (!input.trim() || loading) {
            return;
        }

        let conversationId = activeId;

        try {
            setError("");

            if (!conversationId) {
                const data = await apiRequest(
                    "/conversations",
                    "POST",
                    {}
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
                    message: userText
                }
            );

            setMessages((previous) => {
                const lastMessage = previous[previous.length - 1];

                if (
                    lastMessage?.role === "assistant" &&
                    lastMessage?.content === data.aiMessage.content
                ) {
                    return previous;
                }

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
                        {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>

                    <h2 className="text-lg font-semibold text-gray-800">
                        AI Assistant
                    </h2>
                </header>

                <section className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="mx-auto max-w-3xl">
                        {messages.length === 0 && (
                            <div className="mt-24 text-center">
                                <h1 className="mb-3 text-3xl font-bold text-gray-800">
                                    How can I help you today?
                                </h1>

                                <p className="text-gray-500">
                                    Ask me anything and start a conversation.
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
                            placeholder="Message your AI assistant..."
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
                        AI responses may not always be accurate.
                    </p>
                </footer>
            </main>
        </div>
    );
}