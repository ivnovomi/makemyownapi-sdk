
import { Model, ModelShape, SchemaDefinition } from "../orm";
import { Resource } from "./resource";
import { Filter, QueryOptions, PaginatedResponse } from "./types";
import { Transport } from "../transport/types";

export class Repository<T extends SchemaDefinition> {
    private resource: Resource<ModelShape<T>>;

    constructor(private model: Model<T>, private databaseClient: { transport: Transport }) {
        // Fix: Correct order is (transport, resourceName)
        this.resource = new Resource<ModelShape<T>>(databaseClient.transport, model.name);
    }

    // Typed version of find
    async find(filter?: Filter<ModelShape<T>>, options?: QueryOptions<ModelShape<T>>): Promise<PaginatedResponse<ModelShape<T>>> {
        return this.resource.find(filter, options);
    }

    // Typed version of findOne (by ID)
    async findOne(id: string): Promise<ModelShape<T>> {
        // Fix: Resource uses get() for ID retrieval
        return this.resource.get(id);
    }

    // Typed version of create
    async create(data: Partial<ModelShape<T>>): Promise<ModelShape<T>> {
        return this.resource.create(data);
    }

    // Typed version of update
    async update(id: string, data: Partial<ModelShape<T>>): Promise<ModelShape<T>> {
        return this.resource.update(id, data);
    }

    // Typed version of delete
    async delete(id: string): Promise<boolean> {
        return this.resource.delete(id);
    }
}
