import { DynamicModule, Module, OnApplicationBootstrap } from '@nestjs/common';
import { providerEventsService } from './provider-events.service';
import { SalesforceStreamingModuleOptions } from '@infra/salesforce-streaming';

@Module({
  providers: [providerEventsService],
  exports: [providerEventsService],
})
export class providerEventsModule implements OnApplicationBootstrap {
  constructor(private service: providerEventsService) {}

  static forRoot(
    ops: SalesforceStreamingModuleOptions,
    topicName: string
  ): DynamicModule {
    return {
      module: providerEventsModule,
      providers: [
        {
          provide: SalesforceStreamingModuleOptions,
          useValue: new SalesforceStreamingModuleOptions(ops),
        },
        {
          provide: String,
          useValue: topicName,
        },
      ],
    };
  }

  onApplicationBootstrap() {
    this.service.initialize();
  }
}
