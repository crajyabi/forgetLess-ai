import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY!
);

export async function POST(req: Request) {
  try {
    const { question, reminders } = await req.json();

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
You are ForgetLess AI.

User Question:
${question}

Reminders:
${JSON.stringify(reminders, null, 2)}

Analyze the reminders and answer intelligently.

Include:
- What is most important
- What should be done first
- What may be forgotten
- Productivity advice
`;

    const result = await model.generateContent(prompt);

    return NextResponse.json({
      answer: result.response.text(),
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { answer: "AI response failed." },
      { status: 500 }
    );
  }
}