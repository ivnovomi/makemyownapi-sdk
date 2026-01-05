
export type FieldType = 'string' | 'number' | 'boolean' | 'json' | 'relation';

export interface FieldDefinition {
    type: FieldType;
    required?: boolean;
    unique?: boolean;
    default?: any;
    relationTo?: string; // If type is relation
}

export interface ModelDefinition {
    name: string;
    fields: Record<string, FieldDefinition>;
}

export interface SchemaDefinition {
    models: ModelDefinition[];
}
