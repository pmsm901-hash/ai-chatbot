import { useEffect } from "react";
import { useRouter } from "next/router";

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("ai_chatbot_token");

        if (token) {
            router.replace("/chat");
        } else {
            router.replace("/login");
        }
    }, [router]);

    return (
        <div className="flex min-h-screen items-center justify-center">
            Loading AI Chatbot...
        </div>
    );
}