import { Module } from '@nestjs/common';
import { LoggerService } from './service';

@Module({
  controllers: [],
  providers: [LoggerService],
  exports: [LoggerService],
})
export class LoggerModule {}
