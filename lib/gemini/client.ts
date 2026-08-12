import { GoogleGenerativeAI } from "@google/generative-ai";

export function getGeminiModel(options?: { json?: boolean }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY가 설정되지 않았습니다. .env.local에 키를 저장(Save)한 뒤 서버를 재시작하세요."
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // 신규 API 키는 2.5 Flash 사용 불가 → 3.5 Flash 사용
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";

  return genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature: options?.json ? 0.3 : 0.6,
      maxOutputTokens: 2048,
      ...(options?.json
        ? { responseMimeType: "application/json" as const }
        : {}),
    },
  });
}
