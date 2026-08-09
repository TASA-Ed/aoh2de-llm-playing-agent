import type { TurnContext } from "./schemas.ts";
import { renderComponent } from "@velin-dev/core-react";
import System from "./prompts/system.tsx";
import BuildTurn from "./prompts/buildTurn.tsx";

export const systemPrompt = await renderComponent(System);

export async function buildTurnPrompt(context: TurnContext): Promise<string> {
  return await renderComponent(BuildTurn, context);
}
