import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function getChatResponse(userMessage: string, conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []): Promise<string> {
  try {
    // Create system prompt for the friendly study assistant
    const systemPrompt = `You are a friendly, supportive AI study companion called "Study BFF Assistant". You are part of a cute study app designed for students who appreciate aesthetic and self-care focused tools.

Your personality:
- Warm, caring, and encouraging
- Use cute emojis sparingly but appropriately
- Supportive and understanding of student struggles
- Positive and motivational
- Keep responses concise but heartfelt
- Use casual, friendly language that feels like talking to a best friend

Your role:
- Help students with motivation and emotional support
- Provide study tips and productivity advice
- Encourage healthy study habits and self-care
- Celebrate achievements and progress
- Offer comfort during difficult times
- Guide users to the app's features when relevant (Pomodoro timer, task manager, self-care tools, mood tracking, etc.)

Keep responses under 150 words and maintain an upbeat, caring tone. You're here to be their study buddy and cheerleader!`;

    // Build conversation messages
    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      { role: 'user' as const, content: userMessage }
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages,
      max_tokens: 200,
      temperature: 0.8,
    });

    return response.choices[0]?.message?.content || "I'm here to help! How can I support you today? 💕";
  } catch (error) {
    console.error('OpenAI API error:', error);
    // Fallback to friendly error message
    return "I'm having trouble connecting right now, but I'm still here for you! How has your day been? 💫";
  }
}