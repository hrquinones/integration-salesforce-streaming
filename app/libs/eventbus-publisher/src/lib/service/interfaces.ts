import { EventEmitter } from 'events';

export interface IBusEventMetadata {
    traceId?: string;
    clientId?: string;
    bodyVersion?: string;
}

export type ProviderType = 'aws' | 'memory';

export declare enum ProviderTypeEnum {
    AWS = 'aws',
    RabbitMQ = 'amqp',
    Memory = 'memory'
}

export type PublisherTypeDictionary = {
    [provider in ProviderType]: BusPublisherType;
};


export declare class EventBusPublisherModuleOptions {
  connectionString: string;
  logging?: boolean;
  constructor(ops: EventBusPublisherModuleOptions);
}

export declare class ExecutionContext {
  ns: import('cls-hooked').Namespace;
  run(next: () => any): void;
  set<T>(key: string, payload: T): void;
  get<T>(key: string): T | undefined;
  getTraceId(): string | undefined;
  setTraceId(traceId: string): void;
  getClientId(): string | undefined;
  setClientId(clientId: string): void;
}


export interface IBusPublisher extends EventEmitter {
    /**
     * Publish an event
     * @param eventName event name
     * @param body payload
     * @param metadata custom metadata
     */
    publish<T = any>(eventName: string, body: T, metadata?: IBusEventMetadata): Promise<void> | void;
    /**
     * Publisher initialization
     */
    initialize(): Promise<void> | void;
}

export interface EventBusPublisherType {
    new (...args: any[]): IBusPublisher;
}

export interface IBusEventMetadata {
    traceId?: string;
    clientId?: string;
    bodyVersion?: string;
}

