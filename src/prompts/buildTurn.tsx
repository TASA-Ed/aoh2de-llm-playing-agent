import type { TurnContext } from "../schemas.ts";
import { JSX } from "react";

export default function BuildTurn(context: TurnContext): JSX.Element {
  return (
    <div>
      <h2>CURRENT TURN</h2>
      <hr />

      <p>Turn ID: {context.turn.turnId}</p>

      <p>Turn State: {context.turn.turnState}</p>

      <p>End Turn Button: {context.turn.buttonClickable}</p>

      <p>New Turn Ready: {context.turn.newTurnReady}</p>

      <h2>NATION</h2>
      <hr />

      <p>Gold: {context.nation.gold}</p>

      <p>Movement Points: {context.nation.movePoints}</p>

      <p>Diplomacy Points: {context.nation.diplomacyPoints}</p>

      <p>Technology: {context.nation.technologyLevel}</p>

      <p>Stability: {context.nation.stability}</p>

      <p>Happiness: {context.nation.happiness}</p>

      <p>Population: {context.nation.population}</p>

      <p>Economy: {context.nation.economy}</p>

      <p>Provinces: {context.nation.provinceCount}</p>

      <p>Units: {context.nation.unitCount}</p>

      <p>Income: {context.nation.income}</p>

      <p>Expenses: {context.nation.expenses}</p>

      <p>War Weariness: {context.nation.warWeariness}</p>

      <p>At War: {context.nation.atWar}</p>

      <h2>OWNED PROVINCES</h2>
      <hr />

      <p>{context.provinces.map((p) => `- ${p.id}: ${p.name}`).join("\n")}</p>

      <h2>NEIGHBORING CIVILIZATIONS</h2>
      <hr />

      <p>
        {context.neighbors
          .map((c) => `- ${c.id}: ${c.name} (${c.provinceCount} provinces)`)
          .join("\n")}
      </p>

      <h2>ARMIES</h2>
      <hr />

      <p>
        {context.armies
          .map((army) => `- Province ${army.provinceId}: ${army.troops} troops`)
          .join("\n")}
      </p>

      {context.events.length > 0 && (
        <>
          <h2>RECENT MILITARY EVENTS</h2>
          <hr />

          {context.events.map((event, idx) => (
            <div key={idx}>
              <p>Event {idx + 1}:</p>
              <p>Defender Civilization ID: {event.defenderCivID}</p>
              <p>Total Attacking Troops: {event.totalAttackingTroops}</p>
              <p>Attacking Armies:</p>
              {event.armies.map((army, armyIdx) => (
                <p key={armyIdx}>
                  - Attacker Civ {army.attackerCivID}: {army.troops} troops from Province{" "}
                  {army.fromProvinceID} to Province {army.toProvinceID}
                  {army.isPlayer && " (PLAYER)"}
                </p>
              ))}
            </div>
          ))}
        </>
      )}

      <h2>YOUR TASK</h2>
      <hr />

      <p>Evaluate the current strategic situation.</p>

      <p>You may query additional information using tools.</p>

      <p>Then take the actions you believe are appropriate.</p>

      <p>Do not make assumptions about information that can be obtained through tools.</p>

      <p>When you are satisfied with the turn, call endTurn.</p>
    </div>
  );
}
