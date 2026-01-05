
import { SchemaAdapter } from "./types";
import { SchemaDefinition as AppSchemaDefinition, FieldType } from "../schema/types";
import path from 'path';
import fs from 'fs-extra';
// We need to be able to require TS files. In a real CLI environment, we might use 'ts-node/register' or 'jiti'.
// Since this is a dev tool, let's try to use jiti if available or standard require if compiled.
// For now, we will assume the user points to a compiled JS file OR we use jiti.
// Let's mock a simple require for now, assuming the user might run this in a dev environment with ts-node.

export class NativeAdapter implements SchemaAdapter {
    constructor(private schemaPath: string) {}

    async read(): Promise<AppSchemaDefinition> {
        const absolutePath = path.resolve(process.cwd(), this.schemaPath);
        
        if (!await fs.pathExists(absolutePath)) {
            throw new Error(`Schema file not found at ${absolutePath}`);
        }

        // Dynamic import of the user's schema file
        // Note: In a real-world CLI bundled with NCC/Vercel/etc, dynamic requires can be tricky.
        // We might need 'jiti' to load TS files on the fly.
        // For this implementation, we'll try a standard import.
        
        let userModule;
        try {
            // Check if it's TS
            if (absolutePath.endsWith('.ts')) {
                // Try to register ts-node if not already registered? 
                // Or assume the environment supports it. 
                // A robust CLI would use 'jiti' here.
                // const jiti = require('jiti')(__filename);
                // userModule = jiti(absolutePath);
                
                // Fallback for this environment if jiti isn't installed:
                require('ts-node/register');
                userModule = require(absolutePath);
            } else {
                userModule = require(absolutePath);
            }
        } catch (error) {
            throw new Error(`Failed to load schema file: ${error}`);
        }

        const models: AppSchemaDefinition['models'] = [];

        // We expect the module to export Model instances
        for (const key in userModule) {
            const exportedItem = userModule[key];
            
            // Check if it looks like a Model (has name and getDefinition)
            if (exportedItem && exportedItem.name && typeof exportedItem.getDefinition === 'function') {
                const def = exportedItem.getDefinition();
                const fields: Record<string, any> = {};

                for (const fieldName in def) {
                    const fieldDef = def[fieldName];
                    
                    // Map ORM FieldDefinition to App Schema FieldDefinition
                    // ORM Field: { type: 'string', options: { ... }, relationTo: ... }
                    // App Schema Field: { type: 'string', required: boolean, ... }
                    
                    fields[fieldName] = {
                        type: fieldDef.type,
                        required: fieldDef.options?.required ?? true,
                        unique: fieldDef.options?.unique ?? false,
                        default: fieldDef.options?.default,
                        relationTo: fieldDef.relationTo
                    };
                }

                models.push({
                    name: exportedItem.name,
                    fields
                });
            }
        }

        return { models };
    }
}
