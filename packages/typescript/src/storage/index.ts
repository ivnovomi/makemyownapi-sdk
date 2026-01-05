/**
 * 
 */

import { Transport } from "../transport/types";
import { FileInput, FileMetadata, UploadOptions } from "./types";

export class Storage {
    constructor(private transport: Transport) {}

    /**
     * Uploads a file to the default bucket.
     */
    async upload(file: FileInput, options: UploadOptions = {}): Promise<FileMetadata> {
        const formData = new FormData();

        // Add the file
        // NOTE: In NodeJS 'FormData' requires PollyFill or use of a specific library.
        // We asume that the standard Browser Environment or that the user has Polyfills.
        if (file instanceof Blob) {
            formData.append('file', file, options.name);
        } else {
            // For ArrayBuffer/Uint8Array, we need to convert it to Blob.
            const blob = new Blob([file as ArrayBuffer]);
            formData.append('file', blob, options.name || 'uploaded_file');
        }

        if (options.path) formData.append('path', options.path);
        if (options.public) formData.append('public', 'true');
        if (options.metadata) formData.append('metadata', JSON.stringify(options.metadata));

        // fetch calculates the content-type boundary automatically if you dont pass the header.
        // so thats the way we will tell the Transport to not force 'application/json'

        return this.transport.request<FileMetadata>({
            path:'/storage/upload',
            method: "POST",
            body: formData,
            headers: {
                // 'Content-Type': undefined // Prefereably
            }
        });
    }

    /**
     * Get the URL from the file (Signed if its private)
     */
    async getUrl(path: string): Promise<{ url: string }> {
        return this.transport.request<{ url: string }>({
            path: `/storage/url`,
            method: 'GET',
            params: { path }
        })
    }

    /**
     * Delete the file
     */
    async delete(path: string): Promise<boolean> {
        try {
            await this.transport.request({
                path: '/storage/delete',
                method: 'DELETE',
                body: { path }
            });
            return true;
        } catch (e) {
            console.error(`Error: ${path} deletition was not possible`)
            return false;
        }
    }

    /**
     * List files from a folder in the bucket
     */
    async list(path: string): Promise<FileMetadata[]> {
        return this.transport.request<FileMetadata[]>({
            path: '/storage/list',
            method: 'GET',
            params: { path }
        })
    }
}