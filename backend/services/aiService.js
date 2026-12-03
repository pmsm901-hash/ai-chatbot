
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const generateAIResponse = async (messages) => {
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are a helpful AI assistant."
      },
      ...messages
    ]
  });

  return completion.choices[0].message.content;
};

export default generateAIResponse;
