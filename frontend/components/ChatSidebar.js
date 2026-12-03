import { Plus, MessageSquare, LogOut } from "lucide-react";

export default function ChatSidebar({
    conversations,
    activeId,
    onSelect,
    onNewChat,
    onLogout
}) {
    return (
        <aside className="flex h-full w-72 flex-col bg-gray-900 p-4 text-white">
            <h1 className="mb-6 text-2xl font-bold">
                AI Chatbot
            </h1>

            <button
                onClick={onNewChat}
                className="mb-5 flex items-center gap-3 rounded-lg border border-gray-600 p-3 hover:bg-gray-700"
            >
                <Plus size={20} />
                New Chat
            </button>

            <h2 className="mb-3 text-sm font-semibold text-gray-400">
                CHAT HISTORY
            </h2>

            <div className="flex-1 space-y-2 overflow-y-auto">
                {conversations.map((conversation) => (
                    <button
                        key={conversation._id}
                        onClick={() => onSelect(conversation._id)}
                        className={`flex w-full items-center gap-3 truncate rounded-lg p-3 text-left ${
                            activeId === conversation._id
                                ? "bg-gray-700"
                                : "hover:bg-gray-800"
                        }`}
                    >
                        <MessageSquare size={18} />
                        <span className="truncate">
                            {conversation.title || "New Chat"}
                        </span>
                    </button>
                ))}
            </div>

            <button
                onClick={onLogout}
                className="mt-4 flex items-center gap-3 rounded-lg p-3 text-red-300 hover:bg-gray-800"
            >
                <LogOut size={20} />
                Logout
            </button>
        </aside>
    );
}