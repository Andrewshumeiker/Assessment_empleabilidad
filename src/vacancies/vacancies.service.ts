import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vacancy } from './vacancy.entity';
import { CreateVacancyDto } from './dto/create-vacancy.dto';

@Injectable()
export class VacanciesService {
  constructor(@InjectRepository(Vacancy) private readonly repo: Repository<Vacancy>) { }

  /**
   * Creates a new vacancy. Requires maxApplicants to be set.
   * Default status is active.
   */
  async create(dto: CreateVacancyDto) {
    if (dto.maxApplicants == null) {
      throw new BadRequestException('No se puede crear una vacante sin cupo máximo');
    }
    const vacancy = this.repo.create({ ...dto, isActive: true });
    return this.repo.save(vacancy);
  }

  /**
   * Retrieves all vacancies with optional filters (technology, seniority, status).
   * Ordered by creation date descending.
   */
  findAll(filters?: { technology?: string; seniority?: string; isActive?: boolean }) {
    const qb = this.repo.createQueryBuilder('v');
    if (filters?.technology) {
      qb.andWhere('LOWER(v.technologies) LIKE :tech', { tech: `%${filters.technology.toLowerCase()}%` });
    }
    if (filters?.seniority) {
      qb.andWhere('LOWER(v.seniority) = :sen', { sen: filters.seniority.toLowerCase() });
    }
    if (filters?.isActive != null) {
      qb.andWhere('v.isActive = :active', { active: filters.isActive });
    }
    qb.orderBy('v.createdAt', 'DESC');
    return qb.getMany();
  }

  /**
   * Finds a vacancy or throws NotFoundException.
   */
  async findByIdOrFail(id: string) {
    const vacancy = await this.repo.findOne({ where: { id } });
    if (!vacancy) throw new NotFoundException('Vacante no encontrada');
    return vacancy;
  }

  /**
   * Updates maximum applicants for a vacancy.
   * Throws error if quota <= 0.
   */
  async updateMaxApplicants(id: string, maxApplicants: number) {
    const vacancy = await this.findByIdOrFail(id);
    if (maxApplicants <= 0) throw new BadRequestException('El cupo debe ser mayor a 0');
    vacancy.maxApplicants = maxApplicants;
    return this.repo.save(vacancy);
  }

  async setActive(id: string, isActive: boolean) {
    const vacancy = await this.findByIdOrFail(id);
    vacancy.isActive = isActive;
    return this.repo.save(vacancy);
  }
}
