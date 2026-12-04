#!/usr/bin/env node

import { runTreasuryCli } from "../src/treasury-cli.mjs";

process.exitCode = await runTreasuryCli(process.argv.slice(2));
