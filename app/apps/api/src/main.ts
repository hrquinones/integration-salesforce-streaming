import { Logger } from '@nestjs/common';
import { AppModule } from './app/app.module';
import { RestApplicationFactory, RestApplicationOptions } from '@infra/platform-rest';
import { environment } from './environments';
// import { LoggerService } from '@lib/logger';


async function bootstrap() {

  Logger.log('Iniciando..');

  // const ops: RestApplicationOptions1 = {
  //   apiPrefix: 'v1',
  //   enableCors: true,
  //   trustProxy: false ,
  //   docs: environment.config.get('stage') === 'prod' ? null : {
  //     title: 'SF-provider-event-relay',
  //     description: 'Salesforce provider Event Relay',
  //     servers: environment.config.get('stage') === 'local' ? null : [
  //       { url: '/sf-provider-events'}
  //     ]
  //   },
  //   logger: {
  //     json: environment.config.get('env') === 'production',
  //     excludeEndpoints: [
  //       '^/health'
  //     ]
  //   }
  // };


  const options: RestApplicationOptions = {
    apiPrefix: 'v1',
    apiPrefixOptions: {
      exclude: ['health']
    },
    enableCors: true,
    trustProxy: environment.config.get('env') === 'production',
    versioning: true,
    validation: true,
    docs: {
      title: 'SF provider api rest',
      description: 'SF provider Event Relay',
      servers: environment.config.get('stage') === 'local' ? null : [
        { url: '/sf-provider-events' }
      ]
    },
    logger: {
      level: 'debug',
      json: environment.config.get('env') === 'production',
      stackTrace: environment.config.get('stage') !== 'prod',
      excludeEndpoints: [
        '^/health'
      ],
      sensitiveKeys: [
        /^password$/
      ]
    }
  };


  Logger.log('Options finish');

  const port = environment.config.get('apiPort');
  const app = await RestApplicationFactory.create(AppModule, options);

  Logger.log('iniciando listen..');

  const config = environment.config.get();
  await app.listen(port, () => {
    // eslint-disable-next-line max-len
    Logger.log(`Listening at port: ${config.apiPort} - prefix:/${options.apiPrefix} - environment: ${config.env}@${config.stage}`);
  });


}

bootstrap();
