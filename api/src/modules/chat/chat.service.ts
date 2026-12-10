import { GoogleGenAI } from "@google/genai";
import { getGeminiKey } from "../../config/env.ts";
import type { AuthUser } from "../identity/auth.middleware.ts";
import { buildSystemInstruction, matchFaq } from "./chat.faq.ts";
import { executeTool, TOOL_DECLARATIONS, type ToolResult } from "./chat.tools.ts";

const env = getGeminiKey();

const ai = new GoogleGenAI({ apiKey: env.gemini_api_key });
const model = env.gemini_model ?? "gemini-2.5-flash";

// Bounds the tool round-trips: a confused model cannot loop forever.
const MAX_TOOL_HOPS = 4;

export interface ChatReply {
  message: string;
  previousInteractionId?: string;
  faq: string[];
  tools: string[];
  results: Array<{ tool: string; result: ToolResult }>;
}

interface ReplyParams {
  message: string;
  user?: AuthUser;
  previousInteractionId?: string;
}

type FunctionResultInput = {
  type: "function_result";
  call_id: string;
  name: string;
  result: ToolResult;
};

export const reply = async ({
  message,
  user,
  previousInteractionId,
}: ReplyParams): Promise<ChatReply> => {
  const faqMatches = matchFaq(message);
  const tools: string[] = [];
  const results: ChatReply["results"] = [];

  let input: string | FunctionResultInput[] = message;
  let previous = previousInteractionId;

  for (let hop = 0; hop < MAX_TOOL_HOPS; hop += 1) {
    const interaction = await ai.interactions.create({
      model,
      input,
      system_instruction: buildSystemInstruction(faqMatches, user),
      store: true,
      previous_interaction_id: previous,
      // Anonymous visitors still get FAQ answers; they just have no tools.
      ...(user ? { tools: TOOL_DECLARATIONS } : {}),
    });

    const calls = (interaction.steps ?? []).filter(
      (
        step,
      ): step is {
        type: "function_call";
        id: string;
        name: string;
        arguments: Record<string, unknown>;
      } => step.type === "function_call",
    );

    if (calls.length === 0) {
      return {
        message: interaction.output_text ?? "",
        previousInteractionId: interaction.id,
        faq: faqMatches.map((match) => match.entry.id),
        tools,
        results,
      };
    }

    const functionResults: FunctionResultInput[] = await Promise.all(
      calls.map(async (call) => {
        tools.push(call.name);
        const result = user
          ? await executeTool(call.name, call.arguments, user)
          : {
              ok: false,
              error: {
                code: "UNAUTHENTICATED",
                message: "The user must sign in before any account or payment data can be looked up.",
              },
            };
        results.push({ tool: call.name, result });

        return {
          type: "function_result" as const,
          call_id: call.id,
          name: call.name,
          result,
        };
      }),
    );

    input = functionResults;
    previous = interaction.id;
  }

  return {
    message:
      "I could not finish that lookup. Please try again, or open the booking page to check the details yourself.",
    previousInteractionId: previous,
    faq: faqMatches.map((match) => match.entry.id),
    tools,
    results,
  };
};
