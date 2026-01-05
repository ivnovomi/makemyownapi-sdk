#!/usr/bin/env node

import { Command } from 'commander';
import { pushCommand } from './commands/push';
import { initCommand } from './commands/init';

const program = new Command();

program
  .name('mmoa')
  .description('MakeMyOwnAPI CLI tool')
  .version('0.1.0');

program.addCommand(initCommand);
program.addCommand(pushCommand);

program.parse(process.argv);
