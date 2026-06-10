import { Body, Controller, Get, Logger, Param, Post, Res } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { Response } from 'express';
import { CreateEventSalesforceDto,
  SalesforceTrackInsertService } from './salesforce-track-insert/salesforce-track-insert.service';
import { LockNotSupportedOnGivenDriverError } from 'typeorm';

@Controller()
@ApiTags('api')
export class AppController {
  constructor(private readonly appService: AppService,
    private salesforceTrackInsert: SalesforceTrackInsertService
  ) { }

  @Get('health')
  @ApiOperation({ summary: 'health' })
  healt(@Res() res: Response) {
    return res.status(200).json({
      health: 'OK'
    });
  }

  @Get('info')
  @ApiOperation({ summary: 'Info' })
  getData() {
    return { message: 'Welcome to api!' };
  }

  @Post('tracking-provider/:id_tracking')
  @ApiOperation({ summary: 'Agrega status seguimiento' })
  @ApiBody( {
    schema: {
      type: 'object',
      properties: {
        // eslint-disable-next-line camelcase
        Estado_de_envio__c: { type: 'string' },
        // eslint-disable-next-line camelcase
        Motivo_de_estado__c: { type: 'string' },
        // eslint-disable-next-line camelcase
        Fecha_de_ultima_actualizacion__c: { type: 'string', default: '2022-07-20T15:20:11' },
        // eslint-disable-next-line camelcase
        Id_pedido_interno: {
          description: 'nro documento',
          type: 'string'
        }
      },
    },
  })
  @ApiResponse({ status: 200, description: 'add step tracking' })
  async getMocksalesforce(
    @Param('id_tracking') idTracking: string,
    @Body() body: CreateEventSalesforceDto,
    @Res() res: Response) {
    try {

      Logger.log('[Salesforce Track Insert REQ]', {idTracking, body, });
      // Validate idTracking to prevent SSRF
      const id = /^[a-zA-Z0-9_-]+$/.test(idTracking) ? idTracking : '';
      if (!id) {
        Logger.error('Invalid idTracking parameter');
        return res.status(400).json({ message: 'Invalid idTracking parameter' });
      }
      
      const result = await this.salesforceTrackInsert.getData(body, id);
      Logger.log('[Salesforce Track Insert RES]', result.data);
      return res.status(result.status).json(result.data);

    } catch (error) {
      Logger.log(error);
      res.status(500).json({ message: error.message});
    }

  }
}
