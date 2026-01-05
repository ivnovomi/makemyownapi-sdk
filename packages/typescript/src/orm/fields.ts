
export type FieldType = 'string' | 'number' | 'boolean' | 'json' | 'date' | 'relation';

export interface FieldOptions<T = any> {
    required?: boolean;
    unique?: boolean;
    default?: T;
    primaryKey?: boolean;
}

export interface FieldDefinition<T = any> {
    type: FieldType;
    options: FieldOptions<T>;
    relationTo?: string; // For relations
}

// Type helper to infer TS type from FieldDefinition
export type InferType<F> = F extends FieldDefinition<infer T> ? T : never;

export class FieldBuilder<T> {
    private options: FieldOptions<T> = { required: true };

    constructor(private type: FieldType, private relationTo?: string) {}

    optional(): FieldBuilder<T | null> {
        this.options.required = false;
        return this as any;
    }

    unique(): this {
        this.options.unique = true;
        return this;
    }

    default(value: T): this {
        this.options.default = value;
        return this;
    }

    primaryKey(): this {
        this.options.primaryKey = true;
        return this;
    }

    build(): FieldDefinition<T> {
        return {
            type: this.type,
            options: this.options,
            relationTo: this.relationTo
        };
    }
}

export const string = () => new FieldBuilder<string>('string');
export const number = () => new FieldBuilder<number>('number');
export const boolean = () => new FieldBuilder<boolean>('boolean');
export const date = () => new FieldBuilder<Date>('date');
export const json = <T = any>() => new FieldBuilder<T>('json');
export const relation = (modelName: string) => new FieldBuilder<string>('relation', modelName); // Relations are usually IDs (strings)
