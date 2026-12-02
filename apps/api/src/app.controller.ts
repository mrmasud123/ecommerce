import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // GET /api — quick check that the API is running
  @Get()
  getHealth() {
    return this.appService.getHealth();
  }
}
