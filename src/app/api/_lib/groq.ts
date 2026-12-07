import Groq from "groq-sdk";

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
  timeout: 20_000,
  maxRetries: 0,
});
