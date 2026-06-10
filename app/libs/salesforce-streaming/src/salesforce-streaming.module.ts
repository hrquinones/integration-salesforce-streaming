import { Module } from '@nestjs/common';

import { SalesforceStreamingService } from './service';

@Module({
  providers: [SalesforceStreamingService],
  exports: [SalesforceStreamingService],
})
export class SalesforceStreamingModule {

}
