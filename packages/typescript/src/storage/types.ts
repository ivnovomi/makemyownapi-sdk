/**
 * 
 */

export interface FileMetadata {
    id: string;
    name: string;
    size: number;
    mimeType: string;
    url: string;
    path: string;
    createdAt: string;
    updatedAt: string;
    bucket: string;
}

export interface UploadOptions {
    path?: string;
    name?: string;
    public?: string;
    metadata?: Record<string, any>;
    onProgress?: (progress: number) => void;
}

export type FileInput = File | Blob | ArrayBuffer | Uint8Array;