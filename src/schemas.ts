import { z } from "zod";

export type GameToolsList =
  | "getTurnStats"
  | "getSelfSummary"
  | "getProvinceList"
  | "getNeighborCivs"
  | "getNationInformation"
  | "getArmyList"
  | "moveArmy"
  | "cancelArmyMove"
  | "getProvinceInformation"
  | "constructBuilding"
  | "getDiplomacyStats"
  | "declareWar"
  | "changeRelation"
  | "getMessageList"
  | "actionMessage"
  | "getCurrentEvent"
  | "endTurn";

// -----------------------------
// Tool input schemas
// -----------------------------

export const EmptyInputSchema = z.object({});

export const ProvinceInputSchema = z.object({
  provinceId: z.number().int()
});

export const CivilizationInputSchema = z.object({
  civilizationId: z.number().int()
});

export const MoveArmySchema = z.object({
  fromProvinceId: z.number().int(),
  toProvinceId: z.number().int(),
  units: z.number().int().positive(),
  moveTo: z.boolean().default(false)
});

export const ConstructBuildingSchema = z.object({
  provinceId: z.number().int(),
  buildingType: z.enum([
    "farm",
    "port",
    "fort",
    "tower",
    "library",
    "armoury",
    "workshop",
    "market",
    "supply"
  ])
});

export const ChangeRelationSchema = z.object({
  civilizationId: z.number().int(),

  type: z.enum(["improve", "decrease"]),

  turns: z.number().int().positive()
});

export const EndTurnSchema = z.object({
  summary: z.string().min(1).max(500)
});

export const CancelMoveSchema = z.object({
  fromProvinceId: z.number().int(),
  toProvinceId: z.number().int()
});

export const MessageActionSchema = z.object({
  messageId: z.number().int().min(0),
  type: z.enum(["accept", "decline"])
});

export const OptionalCivilizationSchema = z.object({
  civilizationId: z.number().int().optional()
});

// -----------------------------
// Game state types
// -----------------------------

export type TurnStats = {
  turnId: number;
  turnState: string;
  buttonClickable: boolean;
  hasCurrentMilitaryAction: boolean;
  nextEventAvailable: boolean;
  newTurnReady: boolean;
};

export type NationSummary = {
  gold: number;
  movePoints: number;
  diplomacyPoints: number;
  technologyLevel: number;
  stability: number;
  happiness: number;
  population: number;
  economy: number;
  provinceCount: number;
  unitCount: number;
  income: number;
  expenses: number;
  warWeariness: number;
  atWar: boolean;
};

export type NationInformation = {
  civilizationId: number;
  name: string;
  tagId: number;
  capitalProvinceId: number;
  ideologyId: number;
  religionId: number;
  groupId: number;
  puppetOfCivilizationId: number;
  allianceId: number;
  holyRomanEmpireMember: boolean;
  rankPosition: number;
  rankScore: number;
};

export type DiplomacyStats = {
  our_opinion: number;
  their_opinion: number;
  atWar: boolean;
  truceTurns: number;
  militaryAccessTurns: number;
  nonAggressionPactTurns: number;
  defensivePactTurns: number;
  guaranteeTurns: number;
  isAllied: boolean;
};

export type Message = {
  messageId: number;
  fromCivId: number;
  messageType: string;
  numOfTurnsLeft: number;
  iValue: number;
  iValue2: number;
  TAG: string | null;
  requestsResponse: boolean;
  willPauseTheGame: boolean;
};

export type Province = {
  id: number;
  name: string;
};

export type NeighborCivilization = {
  id: number;
  name: string;
  provinceCount: number;
};

export type Army = {
  provinceId: number;
  troops: number;
};

export type MilitaryEventArmy = {
  attackerCivID: number;
  fromProvinceID: number;
  toProvinceID: number;
  troops: number;
  isPlayer?: boolean;
};

export type CurrentEvent = {
  armies: MilitaryEventArmy[];
  totalAttackingTroops: number;
  defenderCivID: number;
};

export type ProvinceInformation = {
  id: number;
  name: string;
  terrainTypeId: number;
  isCoastal: boolean;
  population: number;
  economy: number;
  developmentLevel: number;
  civilizationId: number;
  buildings: Record<string, number>;
};

export type TurnContext = {
  turn: TurnStats;
  nation: NationSummary;
  provinces: Province[];
  neighbors: NeighborCivilization[];
  armies: Army[];
  events: CurrentEvent[];
};
