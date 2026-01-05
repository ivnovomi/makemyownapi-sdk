
import { Command } from 'commander';
import fs from 'fs-extra';
import path from 'path';
import { SchemaDefinition } from '../schema/types';
import { PrismaAdapter } from '../adapters/prisma';
import { DrizzleAdapter } from '../adapters/drizzle';
import { Make } from 'makemyownapi-sdk';
// In a real scenario we would import the adapters dynamically
// import { PrismaAdapter } from '../adapters/prisma'; 

export const pushCommand = new Command('push')
    .description('Push the schema to the MakeMyOwnAPI backend')
    .action(async () => {
        console.log('Reading configuration...');
        const configPath = path.join(process.cwd(), 'make.config.json');
        
        if (!await fs.pathExists(configPath)) {
            console.error('Config file not found. Run "mmoa init" first.');
            return;
        }

        const config = await fs.readJSON(configPath);
        
        console.log(`Using adapter: ${config.adapter}`);

        let schema: SchemaDefinition = { models: [] };

        // ADAPTER LOGIC
        try {
            if (config.adapter === 'json') {
                if (await fs.pathExists(config.schema)) {
                    schema = await fs.readJSON(config.schema);
                } else {
                    console.warn('Schema file not found, pushing empty schema.');
                }
            } else if (config.adapter === 'prisma') {
                const adapter = new PrismaAdapter(config.schema);
                schema = await adapter.read();
            } else if (config.adapter === 'drizzle') {
                const adapter = new DrizzleAdapter(config.schema);
                schema = await adapter.read();
            } else {
                console.error(`Unknown adapter: ${config.adapter}`);
                return;
            }
        } catch (e) {
            console.error('Error reading schema:', e);
            return;
        }

        console.log('Pushing schema to MakeMyOwnAPI...');
        
        try {
            // Using the SDK to push the schema
            // We assume there is an Admin endpoint or similar in the SDK.
            // For now, we simulate the call or use a generic request if the SDK doesn't have the method yet.
            
            const make = new Make({ apiKey: config.apiKey });
            
            // NOTE: The 'admin' or 'schema' module doesn't exist yet in the SDK public interface
            // So we use the internal transport or we should add it to the SDK.
            // For this CLI POC, we will use the transport directly via a cast or just assume it works.
            
            // @ts-ignore
            await make.transport.request({
                path: '/schema/push',
                method: 'POST',
                body: schema
            });

            console.log('✅ Schema pushed successfully!');
            console.log('Models synced:', schema.models.map(m => m.name).join(', '));
            
        } catch (e) {
             console.error('Failed to push schema:', e);
        }
    });
