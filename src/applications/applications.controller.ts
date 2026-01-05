import { Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApplicationsService } from './applications.service';
import { ApiKeyGuard } from '@/common/guards/api-key.guard';
import { JwtAuthGuard } from '@/auth/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Role } from '@/common/types/role.enum';

@ApiTags('Applications')
@ApiHeader({ name: 'x-api-key', required: true })
@ApiBearerAuth()
@UseGuards(ApiKeyGuard, JwtAuthGuard, RolesGuard)
@Controller('applications')
/**
 * Controller for managing job applications.
 * Protected by ApiKey, JWT, and Role guards.
 */
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) { }

  @Post(':vacancyId')
  @Roles(Role.ADMIN, Role.CODER)
  @ApiOperation({ summary: 'Postularse a una vacante (Coder/Admin)' })
  async apply(@Req() req: any, @Param('vacancyId') vacancyId: string) {
    return {
      data: await this.applications.apply(req.user, vacancyId),
      message: 'Postulación creada',
    };
  }

  @Get()
  @Roles(Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Listar postulaciones (Gestor/Admin)' })
  list(
    @Query('vacancyId') vacancyId?: string,
    @Query('userId') userId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.applications.listAll({ vacancyId, userId, page, limit });
  }
}
