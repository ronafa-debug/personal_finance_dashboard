import { NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/gemini/client";
import { parseChatModelResponse } from "@/lib/gemini/chatActions";
import {
  formatFinanceContextForPrompt,
  getSystemPrompt,
  type ChatMode,
  type FinanceChatContext,
} from "@/lib/gemini/financeContext";
import { todayDateString } from "@/lib/validators";

export const runtime = "nodejs";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  messages?: ChatMessage[];
  mode?: ChatMode;
  financeContext?: FinanceChatContext | null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const messages = body.messages ?? [];
    const mode: ChatMode =
      body.mode === "expense_analysis" ? "expense_analysis" : "general";

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "메시지를 입력해주세요." },
        { status: 400 }
      );
    }

    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser?.content?.trim()) {
      return NextResponse.json(
        { error: "메시지를 입력해주세요." },
        { status: 400 }
      );
    }

    const systemPrompt = getSystemPrompt(mode);
    const financeBlock = body.financeContext
      ? formatFinanceContextForPrompt(body.financeContext)
      : "재무 데이터가 제공되지 않았습니다.";

    const history = messages
      .slice(0, -1)
      .slice(-10)
      .map((m) => `${m.role === "user" ? "사용자" : "코치"}: ${m.content}`)
      .join("\n");

    const prompt = `${systemPrompt}

${financeBlock}

${history ? `[이전 대화]\n${history}\n` : ""}
사용자: ${lastUser.content}

위 요청에 대한 JSON만 출력하세요.`;

    const model = getGeminiModel({ json: true });
    const result = await model.generateContent(prompt);
    const text = result.response.text()?.trim();

    if (!text) {
      return NextResponse.json(
        { error: "응답을 생성하지 못했습니다. 잠시 후 다시 시도해주세요." },
        { status: 502 }
      );
    }

    const fallbackDate =
      body.financeContext?.today || todayDateString();
    const parsed = parseChatModelResponse(text, fallbackDate);

    // update/delete는 클라이언트가 가진 id만 허용하도록 서버에서도 1차 필터
    const knownIds = new Set(
      (body.financeContext?.transactions ?? []).map((t) => t.id)
    );
    const actions = parsed.actions.filter((action) => {
      if (action.op === "create") return true;
      return knownIds.has(action.id);
    });

    return NextResponse.json({
      reply: parsed.reply,
      actions,
      mode,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "챗봇 요청에 실패했습니다.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
