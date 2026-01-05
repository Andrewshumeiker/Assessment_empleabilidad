import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { VacanciesService } from './vacancies.service';
import { CreateVacancyDto } from './dto/create-vacancy.dto';
import { UpdateMaxApplicantsDto } from './dto/update-max-applicants.dto';
import { ToggleActiveDto } from './dto/toggle-active.dto';
import { ApiKeyGuard } from '@/common/guards/api-key.guard';
import { JwtAuthGuard } from '@/auth/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Role } from '@/common/types/role.enum';

import { ApplicationsService } from '@/applications/applications.service';

@ApiTags('Vacancies')
@ApiHeader({ name: 'x-api-key', required: true })
@ApiBearerAuth()
@UseGuards(ApiKeyGuard, JwtAuthGuard, RolesGuard)
@Controller('vacancies')
/**
 * Controller for managing job vacancies.
 * Handling creation, listing, and updates by Gestor/Admin.
 */
export class VacanciesController {
  constructor(
    private readonly vacancies: VacanciesService,
    private readonly applications: ApplicationsService,
  ) { }

  @Get(':id/applications')
  @Roles(Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Consultar postulaciones de una vacante (Gestor/Admin)' })
  async getApplications(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.applications.listAll({ vacancyId: id, page, limit });
  }

  @Get()
  @Roles(Role.ADMIN, Role.GESTOR, Role.CODER)
  @ApiOperation({ summary: 'Listar vacantes (con filtros opcionales)' })
  async list(
    @Query('technology') technology?: string,
    @Query('seniority') seniority?: string,
    @Query('isActive') isActive?: string,
  ) {
    const parsedActive = isActive == null ? undefined : isActive === 'true';
    return this.vacancies.findAll({ technology, seniority, isActive: parsedActive });
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.GESTOR, Role.CODER)
  async get(@Param('id') id: string) {
    return this.vacancies.findByIdOrFail(id);
  }

  @Post()
  @Roles(Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Crear una vacante (Gestor/Admin)' })
  @ApiOkResponse({
    schema: {
      example: {
        success: true,
        data: {
          id: 'uuid',
          title: 'Backend Node/Nest',
          description: '...',
          technologies: 'Node,Nest,Postgres',
          seniority: 'Junior',
          softSkills: 'Comunicación,Trabajo en equipo',
          location: 'Medellín',
          modality: 'remoto',
          salaryRange: '3M-5M',
          company: 'Acme',
          maxApplicants: 10,
          isActive: true,
          createdAt: '2026-01-01T00:00:00.000Z'
        },
        message: 'Operación exitosa'
      }
    }
  })
  async create(@Body() dto: CreateVacancyDto) {
    return this.vacancies.create(dto);
  }

  @Patch(':id/max-applicants')
  @Roles(Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Actualizar cupo máximo (Gestor/Admin)' })
  async updateMax(@Param('id') id: string, @Body() dto: UpdateMaxApplicantsDto) {
    return this.vacancies.updateMaxApplicants(id, dto.maxApplicants);
  }

  @Patch(':id/active')
  @Roles(Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Activar/Inactivar una vacante (Gestor/Admin)' })
  async toggle(@Param('id') id: string, @Body() dto: ToggleActiveDto) {
    return this.vacancies.setActive(id, dto.isActive);
  }
}
