import { Injectable, Logger } from '@nestjs/common';
import { SalesforceStreamingModuleOptions, SalesforceStreamingService } from '@infra/salesforce-streaming';
import { CacheStore, InjectCacheStore } from '@infra/cache';
import { STORE_PROVIDER } from '../constants';
import { environment } from '../../environments';
import { v4 as uuidv4 } from 'uuid';
import { EventbusPublisherService } from '@infra/eventbus-publisher';


@Injectable()
export class providerEventsService {

  constructor(
    private readonly ops: SalesforceStreamingModuleOptions,
    private readonly topicName: string,
    @InjectCacheStore(STORE_PROVIDER)
    private sfproviderStore: CacheStore,
    private readonly publisher: EventbusPublisherService
  ) {
  }


  async initialize() {
    try {

      const conn = await SalesforceStreamingService.connect(this.ops, this.topicName, (message: object) => {
        this.receptionMessage(message);
      });

      SalesforceStreamingService.subscribeAndListen(conn, this.topicName, (message: object) => {
        this.receptionMessage(message);
      });
    } catch (error: unknown) {
      Logger.log(error, { context: 'initialize' });
    }

  }


  async receptionMessage(message: any): Promise<boolean> {
    const traceId = uuidv4();
    try {

      if (!message.event) {
        return false;
      }


      Logger.log({
        message: `[Salesforce] Received Event: ${message.event.replayId}`,
        data: message,
        traceId: traceId
      });


      const eventName = environment.config.get('eventbus').producerEventName;

      const payload = message;
      const replayId = message.event.replayId;


      Logger.log({
        message: `[Redis provider REQ] Get ${STORE_PROVIDER}-${replayId}`,
        traceId: traceId
      });
      const messageprovider = await this.sfproviderStore.get<string>(`-${replayId}`);

      Logger.log({
        message: `[Redis provider RES] Get ${STORE_PROVIDER}-${replayId}`,
        data: (messageprovider === undefined) ? 'sin datos en cache' : messageprovider,
        traceId: traceId
      });

      if (messageprovider === undefined) {
        this.sfproviderStore.set<string>(`-${replayId}`, message, {ttl: 5});
        Logger.log(`[Redis provider SET] Set Catch Event ${STORE_PROVIDER}-${replayId}`);

        await this.publisher.publish(
          eventName,
          payload,
          {traceId: traceId}
        );

        Logger.log({
          message: `[Event Bus] Event ${eventName} published`,
          data: payload,
          traceId: traceId
        });

        this.sfproviderStore.set<string>(`-${replayId}`, message, {ttl: 86400});
        Logger.log(`[Redis provider SET] Set OK ${STORE_PROVIDER}-${replayId}`);

        return true;
      } else {
        return false;
      }

    } catch (error: unknown) {
      Logger.log({
        message: (error as Error).message,
        traceId: traceId
      });

      process.exit(100);

    }

  }


}
