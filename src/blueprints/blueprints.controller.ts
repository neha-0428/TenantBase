import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BlueprintsService } from './blueprints.service.js';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '../auth/guards/jwt-auth.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipes.js';
import {
  type CreateBlueprintDTO,
  createBlueprintSchema,
  type UpdateBlueprintDTO,
  updateBlueprintSchema,
} from './dto/blueprints.dto.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorators.js';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Blueprints')
@ApiBearerAuth()
@Controller('blueprints')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BlueprintsController {
  constructor(private blueprintService: BlueprintsService) {}

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create a JSONB document blueprint (ADMIN only)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name', 'schema'],
      properties: {
        name: { type: 'string', example: 'Blog Post' },
        schema: {
          type: 'object',
          example: {
            fields: [
              { name: 'slug', type: 'string', required: true },
              { name: 'views', type: 'number', required: false },
              { name: 'published', type: 'boolean', required: true },
              { name: 'tags', type: 'string[]', required: false },
            ],
          },
        },
      },
    },
  })
  create(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(createBlueprintSchema)) dto: CreateBlueprintDTO,
  ) {
    return this.blueprintService.create(req.user.tenantId, dto);
  }

  @Get()
  @Roles('ADMIN', 'EDITOR')
  findAll(@Req() req: AuthenticatedRequest) {
    return this.blueprintService.findAll(req.user.tenantId);
  }

  @Get(':id')
  @Roles('ADMIN', 'EDITOR')
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.blueprintService.findOne(req.user.tenantId, id);
  }

  @Patch(':id')
  @Roles('ADMIN')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateBlueprintSchema)) dto: UpdateBlueprintDTO,
  ) {
    return this.blueprintService.update(req.user.tenantId, id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  delete(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.blueprintService.delete(req.user.tenantId, id);
  }
}
