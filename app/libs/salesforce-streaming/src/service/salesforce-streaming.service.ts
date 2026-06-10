import { Injectable, Logger } from '@nestjs/common';
import * as jsforce from 'jsforce';

import { SalesforceStreamingModuleOptions } from '../interfaces';

@Injectable()
export class SalesforceStreamingService {
  private conn: jsforce.Connection;

  constructor(
    private readonly ops: SalesforceStreamingModuleOptions,
    private readonly topicName: string,
    private eventsCallback: (message: any) => any
  ) {
    this.conn = {} as jsforce.Connection;
  }

  public getConn() {
    return this.conn;
  }

  public getTopicName() {
    return this.topicName;
  }

  static async connect(
    ops: SalesforceStreamingModuleOptions,
    topicName: string,
    eventsCallback: (message: any) => any
  ) {
    const logger = new Logger(SalesforceStreamingService.name);
    const conn = new jsforce.Connection({
      oauth2: {
        // you can change loginUrl to connect to sandbox or prerelease env.
        loginUrl: ops.login,
        clientId: ops.consumerId,
        clientSecret: ops.consumerSecret,
        redirectUri: '<callback URI is here>',
      },
    });

    conn.on('reconnect', async function() {
      SalesforceStreamingService.reconnect(
        conn,
        ops,
        topicName,
        eventsCallback
      );
    });

    await conn.login(
      ops.user,
      ops.password + ops.token,
      function(error: any, userInfo: any) {
        if (error) {
          logger.error(error.message, 'Salesforce-streaming-service: connect');
          return error;
        }
      }
    );
    logger.log(`[SalesforceStreamingService] initialized with ${ops.login}`);
    return conn;
  }

  static async reconnect(
    conn: jsforce.Connection,
    ops: SalesforceStreamingModuleOptions,
    topicName: string,
    eventsCallback: (message: any) => any
  ) {
    try {
      const logger = new Logger(SalesforceStreamingService.name);
      logger.log('[SalesforceStreamingService] reconectando...');

      await conn.login(
        ops.user,
        ops.password + ops.token,
        function(error: any, userInfo: any) {
          if (error) {
            logger.error(error.message, 'Salesforce-streaming-service: reconnect');
            return error;
          }
        }
      );

      await SalesforceStreamingService.subscribeAndListen(
        conn,
        topicName,
        eventsCallback,
        -1
      );

      conn.emit('reconnected');
    } catch (error) {
      Logger.log(error, { context: 'reconnect' });
    }
  }

  static async subscribeAndListen(
    conn: jsforce.Connection,
    topicName: string,
    eventsCallback: (message: any) => any,
    replayId = -2
  ) {
    const authFailureExt = new jsforce.StreamingExtension.AuthFailure(
      async function() {
        conn.emit('reconnect');
      }
    );

    const fayeClient = conn.streaming.createClient([authFailureExt]);

    const replayExt = new jsforce.StreamingExtension.Replay(
      topicName,
      replayId
    );
    fayeClient.addExtension(replayExt);

    const subscription = fayeClient.subscribe(topicName, eventsCallback);

    subscription.callback(function() {
      Logger.log('[Salesforce] subscripcion exitosa');
    });

    subscription.errback(function(error: any) {
      Logger.log({
        error,
      });
    });
  }
}
