import { Module } from '@nestjs/common';
import { BlueprintsService } from './blueprints.service.js';
import { BlueprintsController } from './blueprints.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  providers: [BlueprintsService],
  controllers: [BlueprintsController],
  exports: [BlueprintsService]
})
export class BlueprintsModule {}
