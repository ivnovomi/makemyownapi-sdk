
import { SchemaAdapter } from "./types";
import { SchemaDefinition, FieldType } from "../schema/types";
import fs from 'fs-extra';
import path from 'path';

export class DrizzleAdapter implements SchemaAdapter {
    // schemaPath here refers to the directory containing drizzle.config or the output folder
    constructor(private schemaPath: string) {}

    async read(): Promise<SchemaDefinition> {
        // 1. Try to find the output directory.
        // If schemaPath is a file (e.g. drizzle.config.ts), we should try to read it to find 'out'.
        // For simplicity in this iteration, we'll assume schemaPath IS the 'out' directory or contains 'meta'
        // Or we assume the user passed the folder where 'meta' lives.
        
        // Standard Drizzle Kit output:
        // ./drizzle
        //   ├── meta
        //   │   ├── _journal.json
        //   │   ├── 0000_snapshot.json
        //   │   └── ...
        
        let metaDir = path.join(this.schemaPath, 'meta');
        
        // If the user provided a config file path, try to infer the directory
        if ((await fs.stat(this.schemaPath)).isFile()) {
             // If it's a file, assume the output is in a default 'drizzle' folder next to it, 
             // or we would need to parse the config. 
             // Let's assume standard convention: ./drizzle folder in project root if not specified.
             metaDir = path.join(process.cwd(), 'drizzle', 'meta');
        } else {
            // It's a directory, check if it has 'meta'
             if (!await fs.pathExists(metaDir)) {
                 // Maybe the user pointed directly to the 'drizzle' folder
                 metaDir = path.join(this.schemaPath, 'meta');
                 
                 if (!await fs.pathExists(metaDir)) {
                     // Maybe the user pointed to 'meta' directly?
                     if (path.basename(this.schemaPath) === 'meta') {
                         metaDir = this.schemaPath;
                     }
                 }
             }
        }

        if (!await fs.pathExists(metaDir)) {
            throw new Error(`Could not find Drizzle Kit 'meta' directory. Please run 'drizzle-kit generate' first.`);
        }

        // 2. Read _journal.json to find the latest snapshot
        const journalPath = path.join(metaDir, '_journal.json');
        if (!await fs.pathExists(journalPath)) {
             throw new Error(`Could not find _journal.json in ${metaDir}`);
        }

        const journal = await fs.readJSON(journalPath);
        if (!journal.entries || journal.entries.length === 0) {
             return { models: [] };
        }

        // Get latest entry
        const latestEntry = journal.entries[journal.entries.length - 1];
        const snapshotPath = path.join(metaDir, `${latestEntry.tag}.json`);

        if (!await fs.pathExists(snapshotPath)) {
            throw new Error(`Could not find snapshot file: ${snapshotPath}`);
        }

        // 3. Parse the snapshot
        const snapshot = await fs.readJSON(snapshotPath);
        // Snapshot format: { version: "5", dialect: "pg", id: "...", prevId: "...", tables: { ... }, enums: { ... } }
        
        const models: SchemaDefinition['models'] = [];

        for (const tableName in snapshot.tables) {
            const table = snapshot.tables[tableName];
            const fields: Record<string, any> = {};

            for (const columnName in table.columns) {
                const col = table.columns[columnName];
                
                // Map Drizzle Snapshot types to MakeMyOwnAPI types
                let type: FieldType = 'string';
                
                // Drizzle types vary by dialect (pg, mysql, sqlite), but often share names
                const colType = col.type; 

                if (['integer', 'serial', 'bigint', 'smallint', 'real', 'double precision', 'numeric'].includes(colType)) {
                    type = 'number';
                } else if (['boolean'].includes(colType)) {
                    type = 'boolean';
                } else if (['json', 'jsonb'].includes(colType)) {
                    type = 'json';
                } else {
                    type = 'string';
                }
                
                // TODO: Handle relations (Drizzle snapshots store foreignKeys separately in the table object)

                fields[col.name] = {
                    type,
                    required: col.notNull,
                    default: col.default
                };
            }
            
            // Handle Foreign Keys for Relations
            if (table.foreignKeys) {
                for (const fkName in table.foreignKeys) {
                    const fk = table.foreignKeys[fkName];
                    // fk looks like: { columnsFrom: ['authorId'], tableTo: 'users', columnsTo: ['id'], ... }
                    
                    // We only support single column FKs for now
                    if (fk.columnsFrom.length === 1 && fk.columnsTo.length === 1) {
                         const fromCol = fk.columnsFrom[0];
                         const toTable = fk.tableTo;
                         
                         if (fields[fromCol]) {
                             fields[fromCol].type = 'relation';
                             fields[fromCol].relationTo = toTable;
                         }
                    }
                }
            }

            models.push({
                name: table.name,
                fields
            });
        }

        return { models };
    }
}
