import { generateText, GenerateTextResult, stepCountIs, type Output, type Tool } from "ai";

import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

import type { GameClient } from "./game-client.ts";
import { createGameTools } from "./tools.ts";
import { buildTurnPrompt, systemPrompt } from "./prompts.ts";
import type { GameToolsList, TurnContext } from "./schemas.ts";
import { Context } from "@ai-sdk/provider-utils";

export async function runAgentTurn(
  game: GameClient,
  context: TurnContext,
  maxSteps: number,
  onToolCall?: (name: string, input: unknown) => void
): Promise<
  GenerateTextResult<Record<GameToolsList, Tool>, Context, Output.Output<string, string, any>>
> {
  return await generateText({
    model: createOpenAICompatible({
      name: "Base",
      baseURL: process.env.MODEL_BASE_URL!,
      apiKey: process.env.MODEL_API_KEY
    }).chatModel(process.env.MODEL_NAME ?? "gemini-3.6-flash"),

    system: systemPrompt,

    prompt: await buildTurnPrompt(context),

    tools: createGameTools(game, onToolCall),

    stopWhen: stepCountIs(maxSteps)
  });
}
