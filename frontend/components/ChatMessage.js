export default function ChatMessage({ message }) {
    const isUser = message.role === "user";

    return (
        <div className={`mb-5 flex ${isUser ? "justify-end" : "justify-start"}`}>
            <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-5 py-3 ${
                    isUser
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-800"
                }`}
            >
                <p className="mb-1 text-xs font-semibold">
                    {isUser ? "You" : "AI Assistant"}
                </p>

                <p className="leading-7">{message.content}</p>
            </div>
        </div>
    );
}