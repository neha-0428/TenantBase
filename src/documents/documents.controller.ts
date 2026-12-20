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
import { DocumentsService } from './documents.service.js';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '../auth/guards/jwt-auth.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipes.js';
import {
  type CreateDocumentDTO,
  createDocumentSchema,
  type improveDocumentDTO,
  type UpdateDocumentDTO,
  updateDocumentSchema,
  improveDocumentSchema,
} from './dto/documents.dto.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorators.js';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Documents')
@ApiBearerAuth()
@Controller('documents')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DocumentsController {
  constructor(private documentService: DocumentsService) {}

  @Post()
  @Roles('ADMIN', 'EDITOR')
  @ApiOperation({
    summary:
      'Create a tenant-scoped document (optionally validated against a blueprint)',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['title'],
      properties: {
        title: { type: 'string', example: 'Intro to Multi-Tenancy' },
        blueprintId: {
          type: 'string',
          format: 'uuid',
          example: 'optional-blueprint-uuid',
        },
        data: {
          type: 'object',
          example: {
            slug: 'intro-to-multi-tenancy',
            views: 0,
            published: false,
            tags: ['nestjs', 'postgres'],
          },
        },
      },
    },
  })
  create(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(createDocumentSchema)) dto: CreateDocumentDTO,
  ) {
    return this.documentService.create(req.user, dto);
  }

  @Get()
  @Roles('ADMIN', 'EDITOR', 'VIEWER')
  findAll(@Req() req: AuthenticatedRequest) {
    return this.documentService.findAll(req.user.tenantId);
  }

  @Get(':id')
  @Roles('ADMIN', 'EDITOR', 'VIEWER')
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.documentService.findOne(req.user.tenantId, id);
  }

  @Patch(':id')
  @Roles('ADMIN', 'EDITOR')
  update(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(updateDocumentSchema)) dto: UpdateDocumentDTO,
    @Param('id') id: string,
  ) {
    return this.documentService.update(req.user, id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'EDITOR')
  delete(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.documentService.delete(req.user, id);
  }

  @Post(':id/improve')
  @Roles('ADMIN', 'EDITOR')
  @ApiOperation({
    summary:
      'AI preview: polish document title & data using Gemini (Human-in-the-Loop)',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        instruction: {
          type: 'string',
          example: 'Fix grammar and make the tone more professional.',
        },
      },
    },
  })
  improve(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(improveDocumentSchema)) dto: improveDocumentDTO,
  ) {
    return this.documentService.improve(req.user, id, dto);
  }
}
