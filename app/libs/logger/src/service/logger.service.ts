import { Injectable } from '@nestjs/common';
import * as winston from 'winston';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoggerService {
  logger: winston.Logger;
  traceId: string;

  constructor(private env: string, private stage: string) {
    const level = stage === 'local' ? 'debug' : 'info'; // 'verbose'
    this.generateTraceId();

    const traceIdFormat = winston.format(info => {
      info.traceId = this.traceId;
      return info;
    });

    let transportOps = {
      format: winston.format.combine(traceIdFormat(), winston.format.json()),
      silent: false,
    };

    if (stage === 'local') {
      transportOps = {
        format: winston.format.combine(
          traceIdFormat(),
          winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          winston.format.colorize(),
          winston.format.simple()
        ),
        silent: env === 'test',
      };
    }

    /**
     * Create a winston logger
     */
    this.logger = winston.createLogger({
      level,
      exitOnError: false,
      transports: [new winston.transports.Console(transportOps)],
    });
  }

  generateTraceId() {
    this.traceId = uuidv4();
  }

  info(info: any) {
    this.logger.info(info);
  }

  error(message: any) {
    this.logger.error(message);
  }
}
