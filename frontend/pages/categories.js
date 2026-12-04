
import { useRouter } from "next/router";

const categories = [
    {
        id: "finance",
        title: "Finance Chatbot",
        description: "Ask about budgeting, savings, banking and financial concepts.",
        icon: "💰",
        color: "border-green-500"
    },
    {
        id: "health",
        title: "Health Chatbot",
        description: "Ask about general health, nutrition, fitness and wellness.",
        icon: "🏥",
        color: "border-red-500"
    },
    {
        id: "career",
        title: "Career Chatbot",
        description: "Get help with jobs, resumes, interviews and career growth.",
        icon: "💼",
        color: "border-blue-500"
    }
];

export default function Categories() {
    const router = useRouter();

    const selectCategory = (category) => {
        router.push(`/chat?category=${category}`);
    };

    return (
        <div className="min-h-screen bg-gray-100 px-6 py-12">
            <div className="mx-auto max-w-6xl">
                <h1 className="mb-3 text-center text-4xl font-bold text-gray-800">
                    Choose Your AI Assistant
                </h1>

                <p className="mb-12 text-center text-gray-500">
                    Select a category to start chatting with your AI assistant.
                </p>

                <div className="grid gap-8 md:grid-cols-3">
                    {categories.map((category) => (
                        <div
                            key={category.id}
                            className={`rounded-2xl border-t-4 ${category.color} bg-white p-8 shadow-lg transition hover:-translate-y-2 hover:shadow-xl`}
                        >
                            <div className="mb-5 text-5xl">
                                {category.icon}
                            </div>

                            <h2 className="mb-3 text-2xl font-bold text-gray-800">
                                {category.title}
                            </h2>

                            <p className="mb-8 min-h-16 text-gray-600">
                                {category.description}
                            </p>

                            <button
                                onClick={() => selectCategory(category.id)}
                                className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                            >
                                Start Chatting
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
