const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const apiRequest = async (endpoint, method = "GET", body = null) => {
    const token = typeof window !== "undefined"
        ? localStorage.getItem("ai_chatbot_token")
        : null;

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const options = {
        method,
        headers
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${endpoint}`, options);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
};