import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service.js';
import { LoginInputSchema, type LoginInput } from '@tutorbase/shared';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('echo')
  echo(@Body({ schema: LoginInputSchema }) body: LoginInput) {
    return body;
  }
}
