
import { Command } from 'commander';
import fs from 'fs-extra';
import path from 'path';

export const initCommand = new Command('init')
    .description('Initialize a new MakeMyOwnAPI project')
    .action(async () => {
        console.log('Initializing...');
        
        const configPath = path.join(process.cwd(), 'make.config.json');
        
        if (await fs.pathExists(configPath)) {
            console.log('Config file already exists.');
            return;
        }

        const defaultConfig = {
            apiKey: "YOUR_API_KEY",
            schema: "./schema.json",
            adapter: "json" // or "prisma", "drizzle"
        };

        await fs.writeJSON(configPath, defaultConfig, { spaces: 2 });
        console.log('Created make.config.json');
    });
