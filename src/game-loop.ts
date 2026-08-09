import type { GameClient } from "./game-client.ts";

import { runAgentTurn } from "./agent.ts";

import type {
  TurnContext,
  TurnStats,
  NationSummary,
  Province,
  NeighborCivilization,
  Army,
  CurrentEvent
} from "./schemas.ts";

import { renderToolCall, renderTurnHeader, renderTurnComplete } from "./cli.ts";

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function buildTurnContext(game: GameClient, events: CurrentEvent[] = []): Promise<TurnContext> {
  const [turn, nation, provinces, neighbors, armies] = await Promise.all([
    game.post<TurnStats>("/v1/turn/get_stats"),

    game.post<NationSummary>("/v1/self/get_summary"),

    game.post<{ provinces: Province[] }>("/v1/nation/get_province_list"),

    game.post<{
      neighbors: NeighborCivilization[];
    }>("/v1/nation/get_neighbor_civs"),

    game.post<{ armyList: Army[] }>("/v1/army/get_army_list"),
  ]);

  return {
    turn,
    nation,
    provinces: provinces.provinces,
    neighbors: neighbors.neighbors,
    armies: armies.armyList,
    events
  };
}

async function waitForGameReady(game: GameClient) {
  console.log("\nWaiting for game plugin...");

  for (let i = 0; i < 30; i++) {
    if (await game.health()) {
      console.log("Game plugin connected");

      return;
    }

    await sleep(1000);
  }

  throw new Error("Game plugin is not available.");
}

async function waitForNextTurn(game: GameClient, previousTurnId: number) {
  console.log("\nWaiting for next turn...");

  for (let i = 0; i < 60; i++) {
    const stats = await game.post<TurnStats>("/v1/turn/get_stats");

    if (stats.turnId !== previousTurnId && stats.newTurnReady) {
      return stats;
    }

    await sleep(500);
  }

  throw new Error("Timed out waiting for next turn.");
}

async function handleTurnActions(game: GameClient): Promise<CurrentEvent[]> {
  const events: CurrentEvent[] = [];

  console.log("\nProcessing TURN_ACTIONS phase...");

  while (true) {
    const stats = await game.post<TurnStats>("/v1/turn/get_stats");

    if (stats.turnState !== "TURN_ACTIONS") {
      break;
    }

    try {
      const event = await game.post<CurrentEvent>("/v1/event/get_current_event");

      if (event?.armies?.length > 0) {
        console.log(`Event: ${event.totalAttackingTroops} troops attacking defender ${event.defenderCivID}`);
        events.push(event);
      }
    } catch {
      console.log("No current event or error fetching event");
    }

    await game.post("/v1/turn/click_end_turn");
    await sleep(1000);
  }

  console.log(`Collected ${events.length} events from TURN_ACTIONS phase`);

  return events;
}

export async function runGame(game: GameClient) {
  await waitForGameReady(game);

  const maxSteps = Number(process.env.MAX_AGENT_STEPS ?? 20);

  while (true) {
    let stats = await game.post<TurnStats>("/v1/turn/get_stats");

    if (stats.turnState === "TURN_ACTIONS") {
      const events = await handleTurnActions(game);
      stats = await game.post<TurnStats>("/v1/turn/get_stats");

      if (stats.turnState !== "INPUT_ORDERS") {
        console.log(`Game is in ${stats.turnState}, waiting...`);
        await sleep(1000);
        continue;
      }

      const context = await buildTurnContext(game, events);
      renderTurnHeader(context);

      let endTurnCalled = false;

      await runAgentTurn(game, context, maxSteps, (name, input) => {
        renderToolCall(name, input);

        if (name === "endTurn") {
          endTurnCalled = true;
        }
      });

      if (!endTurnCalled) {
        console.log("\nAgent stopped without calling endTurn.");
        console.log("Stopping V1 runner to avoid uncontrolled turns.");
        break;
      }

      await waitForNextTurn(game, context.turn.turnId);
      renderTurnComplete();
      continue;
    }

    const context = await buildTurnContext(game);

    renderTurnHeader(context);

    if (context.turn.turnState !== "INPUT_ORDERS") {
      console.log(`Game is currently in ${context.turn.turnState}.`);

      await sleep(1000);
      continue;
    }

    let endTurnCalled = false;

    await runAgentTurn(game, context, maxSteps, (name, input) => {
      renderToolCall(name, input);

      if (name === "endTurn") {
        endTurnCalled = true;
      }
    });

    if (!endTurnCalled) {
      console.log("\nAgent stopped without calling endTurn.");

      console.log("Stopping V1 runner to avoid uncontrolled turns.");

      break;
    }

    await waitForNextTurn(game, context.turn.turnId);

    renderTurnComplete();
  }
}
