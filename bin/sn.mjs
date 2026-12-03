#!/usr/bin/env node
/**
 * sn · the Second Nature command line (also installed as `second-nature`).
 *
 *   sn help              every command
 *   sn help <command>    one command's options, examples and exit codes
 *   sn --version
 *
 * This file only hands over to src/cli/main.mjs, which loads one command module at a time.
 */
import { main } from '../src/cli/main.mjs';

// A closed pipe (sn library … | head) is not an error worth a stack trace.
process.stdout.on('error', (error) => { if (error.code === 'EPIPE') process.exit(0); throw error; });

main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
