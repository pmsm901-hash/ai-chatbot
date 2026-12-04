
import axios from "axios";

const categoryInstructions = {
    finance: `You are a Finance Chatbot.
Only answer questions about finance, budgeting, saving, banking, loans, investments and financial education.
If the question is outside finance, reply exactly:
"Sorry, I can't help with this field. Please ask a finance-related question."
Do not provide guaranteed investment returns or personalized financial decisions.`,

    health: `You are a Health Chatbot.
Only answer general questions about health, nutrition, fitness, wellness and healthy habits.
If the question is outside health, reply exactly:
"Sorry, I can't help with this field. Please ask a health-related question."
Do not diagnose diseases or prescribe medicines. Encourage users to consult a qualified healthcare professional for medical concerns.`,

    career: `You are a Career Chatbot.
Only answer questions about careers, jobs, resumes, CVs, interviews, professional skills, education and career development.
If the question is outside career topics, reply exactly:
"Sorry, I can't help with this field. Please ask a career-related question."`
};

const generateAIResponse = async (messages, category) => {
    try {
        const instruction = categoryInstructions[category];

        if (!instruction) {
            throw new Error("Invalid chatbot category");
        }

        const response = await axios.post(
            "http://localhost:11434/api/chat",
            {
                model: "llama3.2:3b",
                stream: false,
                messages: [
                    {
                        role: "system",
                        content: instruction
                    },
                    ...messages
                ]
            }
        );

        return response.data.message.content;

    } catch (error) {
        console.log("Ollama Error:", error.message);
        throw new Error("Unable to generate AI response");
    }
};

export default generateAIResponse;
