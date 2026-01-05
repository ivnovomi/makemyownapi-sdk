/**
 * 
 */

import { Transport } from '../transport/types';
import { Filter, QueryOptions, PaginatedResponse } from './types';

export class Resource<T = any> {
  constructor(
    private transport: Transport, // Inyección de dependencia
    private resourceName: string
  ) {}

  async find(filter?: Filter<T>, options?: QueryOptions<T>): Promise<PaginatedResponse<T>> {
    return this.request<PaginatedResponse<T>>('/find', 'POST', { filter, options });
  }

  async create(data: Partial<T>): Promise<T> {
    return this.request<T>('', 'POST', data);
  }

  async get(id: string): Promise<T> {
    return this.request<T>(`/${id}`, 'GET');
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    return this.request<T>(`/${id}`, 'PATCH', data);
  }

  async delete(id: string): Promise<boolean> {
    await this.request(`/${id}`, 'DELETE');
    return true;
  }

  // Helper privado actualizado al nuevo sistema
  private async request<R>(path: string, method: string, body?: any): Promise<R> {
    // Nota: La URL base ya la maneja el transporte (HTTP o Local)
    // Nosotros solo indicamos la ruta relativa al recurso.
    // Ej: si resourceName='users', path='/123' -> '/database/users/123'
    
    const fullPath = `/database/${this.resourceName}${path}`;

    return this.transport.request<R>({
      path: fullPath,
      method,
      body,
      // No necesitamos headers de Auth aquí, el transporte (HttpTransport)
      // ya inyecta la API Key global.
    });
  }
}