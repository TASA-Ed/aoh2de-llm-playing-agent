import { type Tool, tool } from "ai";
import { z } from "zod";

import {
  EmptyInputSchema,
  ProvinceInputSchema,
  CivilizationInputSchema,
  OptionalCivilizationSchema,
  MoveArmySchema,
  CancelMoveSchema,
  ConstructBuildingSchema,
  ChangeRelationSchema,
  MessageActionSchema,
  EndTurnSchema,
  GameToolsList,
  type CurrentEvent
} from "./schemas.ts";

import { GameBusinessError, type GameClient } from "./game-client.ts";

function normalizeError(error: unknown) {
  if (error instanceof GameBusinessError) {
    return {
      ok: false,
      error: {
        code: error.code,
        message: error.message
      }
    };
  }

  return {
    ok: false,
    error: {
      code: "UNKNOWN_ERROR",
      message: error instanceof Error ? error.message : String(error)
    }
  };
}

function success<T>(data: T, action: string) {
  return {
    ok: true,
    action,
    data
  };
}

export function createGameTools(
  game: GameClient,
  onToolCall?: (name: string, input: unknown) => void
): Record<GameToolsList, Tool> {
  const call = (name: string, input: unknown) => {
    onToolCall?.(name, input);
  };

  return {
    // ----------------------------------
    // Turn
    // ----------------------------------

    getTurnStats: tool({
      description: `
Get the current game turn state.

Use this to determine:
- current turn ID
- current turn phase
- whether orders can be issued
- whether the end-turn button is clickable
- whether a new turn is ready

Always use this before ending a turn.
      `,

      inputSchema: EmptyInputSchema,

      execute: async () => {
        call("getTurnStats", {});

        try {
          const data = await game.post("/v1/turn/get_stats");

          return success(data, "turn.get_stats");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    // ----------------------------------
    // Nation
    // ----------------------------------

    getSelfSummary: tool({
      description: `
Get the current player's national summary.

Provides:
- gold
- movement points
- diplomacy points
- technology
- stability
- happiness
- population
- economy
- province count
- army size
- income and expenses
- war weariness
- war status

Use this to evaluate the strategic situation.
      `,

      inputSchema: EmptyInputSchema,

      execute: async () => {
        call("getSelfSummary", {});

        try {
          const data = await game.post("/v1/self/get_summary");

          return success(data, "self.get_summary");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    getProvinceList: tool({
      description: `
Get provinces owned by a civilization.

When civilizationId is omitted, returns provinces owned by
the current player.

Returns internal province IDs and names.

Province IDs must be used when calling province,
army and building tools.
      `,

      inputSchema: OptionalCivilizationSchema,

      execute: async (input: z.infer<typeof OptionalCivilizationSchema>) => {
        call("getProvinceList", input);

        try {
          const data = await game.post("/v1/nation/get_province_list", input);

          return success(data, "nation.get_province_list");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    getNeighborCivs: tool({
      description: `
Get the current player's neighboring civilizations.

Returns:
- civilization ID
- civilization name
- province count

Use this before making diplomatic or military decisions
against neighboring civilizations.
      `,

      inputSchema: OptionalCivilizationSchema,

      execute: async (input: z.infer<typeof OptionalCivilizationSchema>) => {
        call("getNeighborCivs", input);

        try {
          const data = await game.post("/v1/nation/get_neighbor_civs", input);

          return success(data, "nation.get_neighbor_civs");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    getNationInformation: tool({
      description: `
Get detailed information about a civilization.

Returns:
- civilization ID
- name
- tag ID
- capital province ID
- ideology ID
- religion ID
- group ID
- puppet status
- alliance ID
- HRE membership
- rank position and score

When civilizationId is omitted, returns the player's civilization.
Use this to understand a civilization's strategic position.
      `,

      inputSchema: OptionalCivilizationSchema,

      execute: async (input: z.infer<typeof OptionalCivilizationSchema>) => {
        call("getNationInformation", input);

        try {
          const data = await game.post("/v1/nation/get_nation_information", input);

          return success(data, "nation.get_information");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    // ----------------------------------
    // Army
    // ----------------------------------

    getArmyList: tool({
      description: `
Get all non-zero armies belonging to the player.

Returns:
- province ID
- troop count

Use this before issuing army movement orders.
      `,

      inputSchema: EmptyInputSchema,

      execute: async () => {
        call("getArmyList", {});

        try {
          const data = await game.post("/v1/army/get_army_list");

          return success(data, "army.get_list");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    moveArmy: tool({
      description: `
Move the player's army.

Requirements:
- game must be in INPUT_ORDERS
- source and target province IDs must be valid
- units must be available
- movement points must be sufficient

Use moveTo=false for a normal adjacent move.
Use moveTo=true only when a multi-hop route is needed.

Province IDs are internal numeric IDs, not names.

If the action fails, inspect the error and adapt.
      `,

      inputSchema: MoveArmySchema,

      execute: async (input: z.infer<typeof MoveArmySchema>) => {
        call("moveArmy", input);

        try {
          const data = await game.post("/v1/army/move", input);

          return success(data, "army.move");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    cancelArmyMove: tool({
      description: `
Cancel a previously ordered army movement.

Available only during INPUT_ORDERS phase.

For multi-hop movements, toProvinceId is the final destination
of the movement order being cancelled.

Province IDs are internal numeric IDs, not names.
      `,

      inputSchema: CancelMoveSchema,

      execute: async (input: z.infer<typeof CancelMoveSchema>) => {
        call("cancelArmyMove", input);

        try {
          const data = await game.post("/v1/army/cancel_move", input);

          return success(data, "army.cancel_move");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    // ----------------------------------
    // Province
    // ----------------------------------

    getProvinceInformation: tool({
      description: `
Get detailed information about a province.

Provides:
- name
- terrain
- coastal status
- population
- economy
- development
- owner
- buildings

Use this before deciding whether to construct a building.
      `,

      inputSchema: ProvinceInputSchema,

      execute: async (input: z.infer<typeof ProvinceInputSchema>) => {
        call("getProvinceInformation", input);

        try {
          const data = await game.post("/v1/province/get_information", input);

          return success(data, "province.get_information");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    // ----------------------------------
    // Building
    // ----------------------------------

    constructBuilding: tool({
      description: `
Construct one level of a building in a province.

Allowed building types:
farm, port, fort, tower, library,
armoury, workshop, market, supply.

The province must be owned and suitable.
Construction consumes gold and movement points.

Use province information before constructing when
terrain or existing buildings matter.
      `,

      inputSchema: ConstructBuildingSchema,

      execute: async (input: z.infer<typeof ConstructBuildingSchema>) => {
        call("constructBuilding", input);

        try {
          const data = await game.post("/v1/building/construct", input);

          return success(data, "building.construct");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    // ----------------------------------
    // Diplomacy
    // ----------------------------------

    getDiplomacyStats: tool({
      description: `
Get diplomatic relations with a civilization.

Returns:
- our opinion
- their opinion
- war status
- truce
- military access
- non-aggression pact
- defensive pact
- guarantee
- alliance

Use this before diplomatic actions.
      `,

      inputSchema: CivilizationInputSchema,

      execute: async (input: z.infer<typeof CivilizationInputSchema>) => {
        call("getDiplomacyStats", input);

        try {
          const data = await game.post("/v1/diplomacy/get_stats", input);

          return success(data, "diplomacy.get_stats");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    changeRelation: tool({
      description: `
Improve or decrease diplomatic relations.

type must be either:
- improve
- decrease

The action consumes diplomacy points.

Use diplomacy.get_stats before making important
diplomatic decisions.
      `,

      inputSchema: ChangeRelationSchema,

      execute: async (input: z.infer<typeof ChangeRelationSchema>) => {
        call("changeRelation", input);

        try {
          const data = await game.post("/v1/diplomacy/change_relation", input);

          return success(data, "diplomacy.change_relation");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    declareWar: tool({
      description: `
Declare war on a target civilization.

Before calling this:
- Use getDiplomacyStats to confirm not already at war
- Check that no truce is active
- Ensure the declaration is strategically sound

This is a major diplomatic action with significant consequences.
      `,

      inputSchema: CivilizationInputSchema,

      execute: async (input: z.infer<typeof CivilizationInputSchema>) => {
        call("declareWar", input);

        try {
          const data = await game.post("/v1/diplomacy/declare_war", input);

          return success(data, "diplomacy.declare_war");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    // ----------------------------------
    // Message
    // ----------------------------------

    getMessageList: tool({
      description: `
Get the list of diplomatic messages waiting for the player.

Returns messages with:
- message ID (current index)
- sender civilization ID
- message type
- turns remaining
- message-specific values
- whether it requires a response

Message IDs are list indexes and may change when messages
are removed, so query again before later actions.
      `,

      inputSchema: EmptyInputSchema,

      execute: async () => {
        call("getMessageList", {});

        try {
          const data = await game.post("/v1/message/get_message_list");

          return success(data, "message.get_list");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    actionMessage: tool({
      description: `
Accept or decline a diplomatic message.

type must be either:
- accept
- decline

The message is removed from the message box after this action.

Message IDs are current list indexes and may change when
messages are removed, so query the list again before
acting on additional messages.
      `,

      inputSchema: MessageActionSchema,

      execute: async (input: z.infer<typeof MessageActionSchema>) => {
        call("actionMessage", input);

        try {
          const data = await game.post("/v1/message/action_message", input);

          return success(data, "message.action");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    // ----------------------------------
    // Event
    // ----------------------------------

    getCurrentEvent: tool({
      description: `
Get the current military event.

Returns:
- armies participating in the event
- total attacking troops
- defender civilization ID

Returns NO_EVENT error when no event is active.

Use this during TURN_ACTIONS phase to understand
what military actions are occurring.
      `,

      inputSchema: EmptyInputSchema,

      execute: async () => {
        call("getCurrentEvent", {});

        try {
          const data = await game.post<CurrentEvent>("/v1/event/get_current_event");

          return success(data, "event.get_current");
        } catch (error) {
          return normalizeError(error);
        }
      }
    }),

    // ----------------------------------
    // End turn
    // ----------------------------------

    endTurn: tool({
      description: `
Finish the current turn.

Only call this after completing the actions you consider
necessary for the current turn.

Before calling this:
1. Review the current state.
2. Complete necessary military, economic and diplomatic actions.
3. Make sure the game is accepting end-turn input.

The runtime will wait for the game to settle after
clicking the end-turn button.
      `,

      inputSchema: EndTurnSchema,

      execute: async ({ summary }) => {
        call("endTurn", { summary });

        try {
          const before = await game.post<{
            turnId: number;
            turnState: string;
            buttonClickable: boolean;
            hasCurrentMilitaryAction: boolean;
            nextEventAvailable: boolean;
            newTurnReady: boolean;
          }>("/v1/turn/get_stats");

          if (!before.buttonClickable) {
            return {
              ok: false,
              action: "turn.end",
              error: {
                code: "CLICK_END_TURN_NOT_ALLOWED",
                message: "End turn button is not clickable."
              }
            };
          }

          const result = await game.post("/v1/turn/click_end_turn");

          return success(
            {
              summary,
              before,
              result
            },
            "turn.end"
          );
        } catch (error) {
          return normalizeError(error);
        }
      }
    })
  };
}
