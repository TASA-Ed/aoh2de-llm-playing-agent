import { parseArgs, ParseArgsOptionsConfig, styleText } from "node:util";
import AppPackage from "../package.json" with { type: "json" };
import { GameClient } from "./game-client.ts";
import { runGame } from "./game-loop.ts";

export const VERSION = AppPackage.version.split(".");
export const APP_NAME = "LLM Playing Agent" as const;

export default runGame;

const options = {
  help: {
    type: "boolean",
    default: false,
    short: "h"
  },
  version: {
    type: "boolean",
    default: false,
    short: "v"
  }
} as const satisfies ParseArgsOptionsConfig;

const { values } = parseArgs({
  args: process.argv.slice(2),
  options
});

if (values.help) {
  console.log(`Usage: aoh2de-lpa [option]
Options:
  -h, --help               show help information.
  -v, --version            show LLM Playing Agent version.
`);
} else if (values.version) {
  console.log("LLM Playing Agent", AppPackage.version);
  console.log("Node", process.versions.node);
  console.log("V8", process.versions.v8);
  if (process.versions.electron) console.log("Electron", process.versions.electron);
} else {
  if (!process.env.MODEL_BASE_URL) {
    console.error("MODEL_BASE_URL not found!");
    process.exit(1);
  }

  const apiUrl = process.env.GAME_API_URL ?? "http://127.0.0.1:8080";
  const game = new GameClient(apiUrl);

  console.log(styleText(["blue", "bold"], `${APP_NAME} ${VERSION.join(".")}\n`));

  console.log(`Game API: ${apiUrl}`);
  console.log(`Request Interval Ms: ${Number(process.env.INTERVAL_MS) || 3000}`);

  runGame(game).catch((error) => {
    console.error("");
    console.error("Agent stopped:");
    console.error(error);

    process.exitCode = 1;
  });
}
