// src/database/types.ts

// Filter Operators (inspiration from MDB/Prisma)
export type FilterOperator<T> = {
    eq?: T;
    neq?: T;
    gt?: T;
    gte: T;
    lt?: T;
    lte?: T;
    in?: T[];
    nin?: T[];
    contains?: string; // Just for strings
    like?: string; // SQL Style
};

// A filter is an object where every key of the model T, can have operators.
export type Filter<T> = {
    [K in keyof T]?: T[K] | FilterOperator<T[K]>;
} & {
    OR?: Filter<T>[];
    AND?: Filter<T>[];
}

// Querying options
export interface QueryOptions<T> {
    select?: (keyof T)[]; // What columns to bring
    sort?: { [K in keyof T]?: 'asc' | 'desc' };
    limit?: number;
    offset?: number;
}

// Paginated Response
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        limit: number;
        offset: number;
        hasMore: boolean;
    }
}

// Base Interface for any resource
export interface BaseResource {
    id: String;
    createdAt: string;
    updatedAt: string;
}