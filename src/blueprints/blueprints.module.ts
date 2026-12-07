import { Module } from '@nestjs/common';
import { BlueprintsService } from './blueprints.service.js';
import { BlueprintsController } from './blueprints.controller.js';

@Module({
  providers: [BlueprintsService],
  controllers: [BlueprintsController]
})
export class BlueprintsModule {}
