
import { FieldDefinition, InferType } from './fields';

export type SchemaDefinition = Record<string, FieldDefinition | any>; // any allows for the builder instance before .build() is called if we want to be lenient, but ideally we normalize

// Helper to extract the raw shape
export type ModelShape<T extends SchemaDefinition> = {
    [K in keyof T]: InferType<T[K]>
};

export class Model<T extends SchemaDefinition> {
    public name: string;
    public schema: T;

    constructor(name: string, schema: T) {
        this.name = name;
        this.schema = schema;
    }

    // Helper to get the plain schema object (for the CLI/Adapter)
    getDefinition() {
        const definition: Record<string, any> = {};
        for (const [key, value] of Object.entries(this.schema)) {
            if (value instanceof Object && 'build' in value && typeof value.build === 'function') {
                 definition[key] = value.build();
            } else {
                 definition[key] = value;
            }
        }
        return definition;
    }
}

export function defineModel<T extends Record<string, any>>(name: string, schema: T) {
    // We normalize the schema here: if users passed builders, we build them.
    // Actually, to keep types working nicely, we might want to keep them as builders until runtime usage?
    // Let's assume the user calls .build() or we do it automatically.
    // To make DX better, let's allow passing the Builder directly and we unwrap it.
    
    const processedSchema: any = {};
    
    for (const key in schema) {
        const field = schema[key];
        if (field && typeof field.build === 'function') {
            processedSchema[key] = field.build();
        } else {
            processedSchema[key] = field;
        }
    }

    return new Model(name, processedSchema as T);
}
