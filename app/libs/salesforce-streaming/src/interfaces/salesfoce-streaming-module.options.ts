export class SalesforceStreamingModuleOptions {
  login?: string;
  url?: string;
  user!: string;
  token!: string;
  password?: string;
  consumerId?: string;
  consumerSecret?: string;

  constructor(value: Partial<SalesforceStreamingModuleOptions>) {
    Object.assign(this, value);
  }
}
