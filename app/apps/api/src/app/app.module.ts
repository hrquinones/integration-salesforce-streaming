import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { providerEventsModule } from './provider-events';

import { environment } from '../environments';
import { CacheStoreModule } from '@infra/cache';
import { STORE_PROVIDER } from './constants';
import { EventbusPublisherModule } from '@infra/eventbus-publisher';
import { HttpModule } from '@nestjs/axios';


@Module({
  imports: [
    providerEventsModule
      .forRoot(environment.config.get('salesforce'), environment.config.get('topicName')
      ),
    CacheStoreModule.forRoot(
      {
        connectionString: (environment.config.get('env') === 'development' ? 'redis://' : 'rediss://') + environment.config.get('cache').url,
        password: environment.config.get('cache').password,
        throwErrors: environment.config.get('cache').throwErrors,
      },
      [
        { name: STORE_PROVIDER }
      ]
    ),
    EventbusPublisherModule.forRoot({
      connectionString: environment.config.get('eventbus').producerEventConnectString + '/' +
        environment.config.get('eventbus').producerSourceName
    }),
    HttpModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
