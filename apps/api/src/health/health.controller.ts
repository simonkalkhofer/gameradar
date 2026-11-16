import { Controller, Get } from '@nestjs/common';
import { APP_NAME } from '@gameradar/shared';

export interface HealthResponse {
  status: 'ok';
  app: string;
}

@Controller('health')
export class HealthController {
  @Get()
  check(): HealthResponse {
    return { status: 'ok', app: APP_NAME };
  }
}
