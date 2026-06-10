import { Test, TestingModule } from '@nestjs/testing';
import { providerEventsService } from './provider-events.service';
import { providerEventsModule } from './provider-events.module';
import { STORE_PROVIDER } from '../constants';

import { environment } from '../../environments';


import {
  EventBusTestingModule
} from '@infra/event-bus/testing';
import { CacheStoreTestingModule } from '@infra/cache/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import * as path from 'path';
import * as os from 'os';
import { v4 as uuidv4 } from 'uuid';

const database = path.join(os.tmpdir(), uuidv4() + '.sqlite');

describe('provider Events Service', () => {
  let service: providerEventsService;
  let app: INestApplication;

  beforeEach(async () => {

    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [
        providerEventsModule
          .forRoot(environment.config.get('salesforce'), environment.config.get('topicName')
          ),
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: database,
          synchronize: true,
          autoLoadEntities: true
        }),
        CacheStoreTestingModule.forRoot({},
          [
            { name: STORE_PROVIDER }
          ]
        ),

        EventBusTestingModule.forRoot({ sourceName: 'todo' })
      ],
      providers: [
      ],
    }).compile();

    // Important to load all modules
    app = moduleRef.createNestApplication();
    await app.init();


    service = moduleRef.get<providerEventsService>(providerEventsService);
    service.initialize();


  });

  it('should be defined', async () => {

    expect(await service.receptionMessage({error: 'Error'})).toEqual(false);

  });

  it('Responde con true, un json mock valido', async () => {
    const message = {'event': {'createdDate': '2022-07-12T16:18:25.416Z', 'replayId': 290, 'type': 'created'},
      'sobject': {
        'CreatedDate': '2022-07-12T16:18:25.000Z',
        'Estado_de_envio__c': 'En custodia',
        'Fecha_de_ultima_actualizacion__c': '2022-07-08T18:20:00.000Z',
        'Id': 'a0P7g000004XeAYEA0',
        'Id_de_tracking_de_envio_provider__c': '123456345',
        'Id_pedido_interno': '27030334',
        'Link_seguimiento_provider__c': 'https://www.provider.com/#!/informacionEnvio/123456345',
        'Motivo_de_estado__c': 'Distribucion', 'Tipo__c': null
      }};
    expect(await service.receptionMessage(message)).toEqual(true);
  });

  it('Responde con false, un json mock valido, ' +
  'primero se graba y en la sig prueba no porque ya existe en cache', async () => {
    const message = {'event': {'createdDate': '2022-07-12T16:18:25.416Z', 'replayId': 290, 'type': 'created'},
      'sobject': {
        'CreatedDate': '2022-07-12T16:18:25.000Z',
        'Estado_de_envio__c': 'En custodia',
        'Fecha_de_ultima_actualizacion__c': '2022-07-08T18:20:00.000Z',
        'Id': 'a0P7g000004XeAYEA0',
        'Id_de_tracking_de_envio_provider__c': '123456345',
        'Id_pedido_interno': '27030334',
        'Link_seguimiento_provider__c': 'https://www.provider.com/#!/informacionEnvio/123456345',
        'Motivo_de_estado__c': 'Distribucion', 'Tipo__c': null
      }};
    expect(await service.receptionMessage(message)).toEqual(true);

    expect(await service.receptionMessage(message)).toEqual(false);

  });


});



