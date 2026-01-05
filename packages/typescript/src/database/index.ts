/**
 * 
 */


import { Transport } from '../transport/types';
import { Resource } from './resource';
import { Repository } from './repository';
import { Model, SchemaDefinition } from '../orm';

export class Database {
  // Ahora guardamos transport, no config
  constructor(private transport: Transport) {}

  public resource<T = any>(name: string): Resource<T> {
    // Pasamos el transporte al recurso
    return new Resource<T>(this.transport, name);
  }

  public repository<T extends SchemaDefinition>(model: Model<T>): Repository<T> {
    return new Repository(model, { transport: this.transport });
  }
}