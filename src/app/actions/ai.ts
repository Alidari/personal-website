"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { verifySession } from "@/lib/auth";
import { cookies as getCookies } from "next/headers";

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in environment variables. Please configure it in your .env file.");
  }
  return new GoogleGenerativeAI(apiKey);
}

// Security wrapper to ensure only logged-in administrators can use the AI assistant
async function checkAuth() {
  const cookieStore = await getCookies();
  const sessionCookie = cookieStore.get("admin-session")?.value;
  if (!sessionCookie) throw new Error("Unauthorized access. Admin session required.");
  
  const session = await verifySession(sessionCookie);
  if (!session) throw new Error("Unauthorized access. Expired session.");
  return session;
}

export async function improveText(text: string): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    await checkAuth();
    if (!text || text.trim() === "") {
      return { success: false, error: "Text is empty" };
    }

    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are an expert technical editor. Improve the following text, correcting grammar, punctuation, style, and flow. Keep the tone professional, neat, and engaging.
IMPORTANT: You MUST preserve the original language of the text (e.g. if the input is Turkish, output Turkish; if English, output English).
IMPORTANT: Return ONLY the improved text. Do not add any introductory or concluding remarks, explanations, or quotes.

Text to improve:
"""
${text}
"""`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { success: true, data: response.text().trim() };
  } catch (error: any) {
    console.error("Gemini AI Improve Text error:", error);
    return { success: false, error: error.message || "AI failed to process request" };
  }
}

export async function continueWriting(contextText: string): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    await checkAuth();
    if (!contextText || contextText.trim() === "") {
      return { success: false, error: "Context text is empty" };
    }

    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Based on the following blog content, write a single logical, engaging, and well-written next paragraph.
IMPORTANT: Match the tone, style, technical depth, and language of the provided text perfectly.
IMPORTANT: Return ONLY the newly generated paragraph. Do not repeat the input text, do not add introductions, explanations, or formatting markers.

Previous context content:
"""
${contextText}
"""`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { success: true, data: response.text().trim() };
  } catch (error: any) {
    console.error("Gemini AI Continue Writing error:", error);
    return { success: false, error: error.message || "AI failed to process request" };
  }
}

export async function generateSummaryAndSlug(title: string, content: string): Promise<{ success: boolean; summary?: string; slug?: string; error?: string }> {
  try {
    await checkAuth();
    if (!title) return { success: false, error: "Title is required" };

    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Analyze the following blog post title and content.
Generate:
1. A concise, professional 2-sentence summary of the post for SEO purposes.
2. A SEO-friendly URL slug derived from the title (lowercase, alphanumeric characters and hyphens only, no trailing hyphens).

Title: ${title}
Content: ${content || "(empty content)"}

IMPORTANT: Return your response strictly as a JSON object with keys "summary" and "slug". Do NOT wrap the JSON in markdown code blocks like \`\`\`json. Return ONLY the raw JSON text.
Example response: {"summary": "A deep dive into REST API principles...", "slug": "rest-api-design-principles"}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    // Clean any potential markdown code block backticks if AI returns them anyway
    const cleanJson = text.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const data = JSON.parse(cleanJson);
    
    return { 
      success: true, 
      summary: data.summary, 
      slug: data.slug 
    };
  } catch (error: any) {
    console.error("Gemini AI Summary & Slug error:", error);
    return { success: false, error: error.message || "AI failed to process request" };
  }
}

export async function generateDraft(topic: string): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    await checkAuth();
    if (!topic || topic.trim() === "") {
      return { success: false, error: "Topic is required" };
    }

    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Create a comprehensive, highly engaging, and structured blog post draft about the topic: "${topic}".
The draft should be written in clean Markdown (MDX compatible) format.
Include:
- An eye-catching H1 Title
- Structured sections with H2 and H3 headings
- Concise, high-value paragraphs
- Bullet points, practical code blocks or examples if applicable

IMPORTANT: Keep the tone highly professional, modern, and educational. Write the draft in Turkish if the prompt is in Turkish, otherwise in English.
IMPORTANT: Return ONLY the markdown/MDX content. Do not add introductory conversational remarks like "Sure, here is...".

Topic: ${topic}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { success: true, data: response.text().trim() };
  } catch (error: any) {
    console.error("Gemini AI Generate Draft error:", error);
    return { success: false, error: error.message || "AI failed to process request" };
  }
}
