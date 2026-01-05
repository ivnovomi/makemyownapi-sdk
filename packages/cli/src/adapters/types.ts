
import { SchemaDefinition } from "../schema/types";

export interface SchemaAdapter {
    /**
     * Reads the schema from the source (file, db, etc)
     * and returns a standard SchemaDefinition
     */
    read(): Promise<SchemaDefinition>;

    /**
     * Optional: Write a schema back to the source
     */
    write?(schema: SchemaDefinition): Promise<void>;
}
