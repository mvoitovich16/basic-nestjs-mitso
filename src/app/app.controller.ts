import { Controller, Get } from '@nestjs/common';

import { Public } from '../common/decorators/public.decorator';

@Controller()
export class AppController {
  @Public()
  @Get()
  getRoot(): string {
    return 'Service is running!';
  }
}
