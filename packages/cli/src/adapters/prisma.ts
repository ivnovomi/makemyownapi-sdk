
import { SchemaAdapter } from "./types";
import { SchemaDefinition, FieldType } from "../schema/types";
import fs from 'fs-extra';
import { getDMMF } from '@prisma/internals';

export class PrismaAdapter implements SchemaAdapter {
    constructor(private schemaPath: string) {}

    async read(): Promise<SchemaDefinition> {
        const datamodel = await fs.readFile(this.schemaPath, 'utf-8');
        
        // Use Prisma's own parser to get the AST (DMMF)
        const dmmf = await getDMMF({ datamodel });
        
        const models: SchemaDefinition['models'] = [];

        for (const model of dmmf.datamodel.models) {
            const fields: Record<string, any> = {};

            for (const field of model.fields) {
                // Map Prisma types to MakeMyOwnAPI types
                let type: FieldType = 'string';
                let relationTo: string | undefined = undefined;

                if (field.kind === 'scalar') {
                    if (field.type === 'Int' || field.type === 'Float' || field.type === 'Decimal' || field.type === 'BigInt') {
                        type = 'number';
                    } else if (field.type === 'Boolean') {
                        type = 'boolean';
                    } else if (field.type === 'Json') {
                        type = 'json';
                    } else {
                        type = 'string'; // DateTime, String, Bytes, etc.
                    }
                } else if (field.kind === 'object') {
                    type = 'relation';
                    relationTo = field.type;
                } else if (field.kind === 'enum') {
                    type = 'string'; // Treat enums as strings for now
                }

                fields[field.name] = {
                    type,
                    required: field.isRequired,
                    unique: field.isUnique,
                    default: field.default,
                    relationTo
                };
            }

            models.push({
                name: model.name,
                fields
            });
        }

        return { models };
    }
}
