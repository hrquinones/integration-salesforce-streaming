import * as path from 'path';
import { ConfigEvironmentFactory } from '@infra/core';
import {StageTypeEnum, EnvironmentTypeEnum} from './interfaces';
/**
 *
 * Keep configurations centralized
 *
 */
const schema = {
  apiPort: {
    doc: 'Api port',
    format: 'port',
    default: 8000,
    env: 'API_PORT',
    coerse: (val: string | number): number => {
      if (!val) {
        return 8000;
      }

      return typeof val === 'string' ? Number(val) : val;
    },
  },
  env: {
    doc: 'The application environment.',
    format: Object.values(EnvironmentTypeEnum),
    default: EnvironmentTypeEnum.Development,
    env: 'NODE_ENV',
  },
  stage: {
    doc: 'The application stage.',
    format: Object.values(StageTypeEnum),
    default: StageTypeEnum.Local,
    env: 'NODE_ENV_STAGE',
  },
  salesforce: {
    login: {
      doc: 'Url login salesforce',
      format: String,
      default: null,
      env: 'SALESFORCE_LOGIN',
    },
    url: {
      doc: 'Url gral salesforce',
      format: String,
      default: null,
      env: 'SALESFORCE_URL',
    },
    token: {
      doc: 'Account token',
      format: String,
      default: null,
      env: 'SALESFORCE_TOKEN',
    },
    user: {
      doc: 'Account user',
      format: String,
      default: null,
      env: 'SALESFORCE_USER',
    },
    password: {
      doc: 'Account password',
      format: String,
      default: null,
      env: 'SALESFORCE_PASSWORD',
    },
    consumerId: {
      doc: 'Account password',
      format: String,
      default: null,
      env: 'SALESFORCE_CONSUMERID',
    },
    consumerSecret: {
      doc: 'Account password',
      format: String,
      default: null,
      env: 'SALESFORCE_CONSUMERSECRET',
    },
    serviceTracking: {
      doc: 'Service Tracking',
      format: String,
      default: null,
      env: 'SALESFORCE_SERVICE_TRACKING',
    },
  },
  topicName: {
    doc: '',
    format: String,
    default: null,
    env: 'SUBSCRIBER_TOPIC_NAME',
  },
  cache: {
    url: {
      doc: '',
      format: String,
      default: null,
      env: 'CACHE_REDIS_URL',
    },
    throwErrors: {
      doc: '',
      format: Boolean,
      default: null,
      env: 'CACHE_THROW_ERRORS'
    },
    password: {
      doc: 'Token Redis',
      format: String,
      default: null,
      env: 'CACHE_REDIS_TOKEN',
      allowEmptyValues: true
    },
  },
  eventbus: {
    producerSourceName: {
      doc: 'Source Name',
      format: String,
      default: null,
      env: 'SOURCE_NAME',
    },
    producerEventConnectString: {
      doc: 'Event Connect String',
      format: String,
      default: null,
      env: 'EVENT_CONNECT_STRING',
    },
    producerEventName: {
      doc: 'Event Name',
      format: String,
      default: null,
      env: 'EVENT_NAME',
    },
  }
};

const root = process.env.NODE_ENV === 'test' ?
  path.join(__dirname, '../../../../') : path.join(__dirname, '../../../');
const envexample = path.join(root, '.env.example');
const envfile = process.env.NODE_ENV === 'test' ? envexample : path.join(root, '.env');
const allowEmptyValues = process.env.NODE_ENV === 'test';

export const config = ConfigEvironmentFactory.create(
  envfile,
  envexample,
  schema,
  allowEmptyValues,
);
