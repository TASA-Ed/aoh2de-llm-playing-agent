import type { TurnContext } from "./schemas.js";

export function renderTurnHeader(context: TurnContext) {
  const { turn, nation } = context;

  console.log("");
  console.log("╭────────────────────────────────────────────╮");
  console.log("│             LLM Playing Agent              │");
  console.log("╰────────────────────────────────────────────╯");

  console.log("");
  console.log(`Turn: ${turn.turnId}`);

  console.log(`State: ${turn.turnState}`);

  console.log("");

  console.log("Nation");

  console.log(`  Gold:          ${nation.gold}`);

  console.log(`  Economy:       ${nation.economy}`);

  console.log(`  Population:    ${nation.population}`);

  console.log(`  Provinces:     ${nation.provinceCount}`);

  console.log(`  Army:          ${nation.unitCount}`);

  console.log(`  Technology:    ${nation.technologyLevel}`);

  console.log(`  Stability:     ${nation.stability}`);

  console.log(`  Happiness:     ${nation.happiness}`);

  console.log("");

  console.log("> Agent is thinking...");
}

export function renderToolCall(name: string, input: unknown) {
  console.log("");

  console.log(`  TOOL  ${name}`);

  if (input && typeof input === "object" && Object.keys(input).length > 0) {
    console.log(`        ${JSON.stringify(input)}`);
  }
}

export function renderTurnComplete() {
  console.log("");

  console.log("✓ Turn complete.");
}
