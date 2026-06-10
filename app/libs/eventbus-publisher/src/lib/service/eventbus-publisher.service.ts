import { Injectable } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import {EventBusPublisherModuleOptions, ExecutionContext,
  IBusPublisher, IBusEventMetadata} from './interfaces';

import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EventbusPublisherService {
  private ops;
  private readonly context;
  private readonly provider;
  protected logger: Logger;
  protected initialized: boolean;

  constructor(ops: EventBusPublisherModuleOptions,
    context: ExecutionContext, provider: IBusPublisher) {
    this.ops = ops;
    this.context = context;
    this.provider = provider;
    this.logger = new Logger('EventBus');
    this.initialized = false;
  }

  initialize() {
    if (this.initialized) {
      return;
    }
    this.initialized = true;
    this.provider.on('error', (error: any) => {
      if (this.ops.logging) {
        return this.logger.error(error);
      }
      throw error;
    });
    this.provider.initialize();
    if (this.ops.logging) {
      return this.logger.log('EventBusPublisher initialized');
    }
  }


  /**
     * Publish an event
     * @param eventName event name
     * @param body payload
     * @param metadata custom metadata
     */

  publish(eventName: string, body: object, metadata: IBusEventMetadata = {}) {
    const meta = metadata || {};
    meta.traceId = meta.traceId || uuidv4();
    if (this.context) {
      meta.traceId = this.context.getTraceId() || meta.traceId;
      const clientId = this.context.getClientId();
      if (clientId) {
        meta.clientId = clientId;
      }
    }
    return this.provider.publish(eventName, body, metadata);
  }
}
