import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { DocumentsService } from './documents.service.js';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/guards/jwt-auth.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipes.js';
import { type CreateDocumentDTO, createDocumentSchema, type UpdateDocumentDTO, updateDocumentSchema } from './dto/documents.dto.js';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
    constructor (private documentService: DocumentsService) {}

    @Post()
    create(
        @Req() req: AuthenticatedRequest,
        @Body(new ZodValidationPipe(createDocumentSchema)) dto: CreateDocumentDTO, 
    ) {
        return this.documentService.create(req.user.tenantId, req.user.userId, dto)
    }

    @Get()
    findAll(
        @Req() req: AuthenticatedRequest
    ) {
        return this.documentService.findAll(req.user.tenantId)
    }

    @Get(':id')
    findOne(
        @Req() req: AuthenticatedRequest,
        @Param('id') id: string 
    ) {
        return this.documentService.findOne(req.user.tenantId, id)
    }

    @Patch(':id')
    update(
        @Req() req: AuthenticatedRequest,
        @Body(new ZodValidationPipe(updateDocumentSchema)) dto: UpdateDocumentDTO,
        @Param('id') id: string
    ) {
        return this.documentService.update(req.user.tenantId, id, dto)
    }

    @Delete(':id')
    delete(
        @Req() req: AuthenticatedRequest,
        @Param('id') id: string
    ) {
        return this.documentService.delete(req.user.tenantId, id)
    }

    
    
    
}
