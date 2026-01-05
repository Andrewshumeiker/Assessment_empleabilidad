import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application } from './application.entity';
import { Vacancy } from '@/vacancies/vacancy.entity';
import { Role } from '@/common/types/role.enum';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application) private readonly appRepo: Repository<Application>,
    @InjectRepository(Vacancy) private readonly vacancyRepo: Repository<Vacancy>,
  ) { }

  async apply(user: { id: string; role: Role }, vacancyId: string) {
    if (![Role.CODER, Role.ADMIN].includes(user.role)) {
      throw new ForbiddenException('Solo un coder puede postularse');
    }

    const vacancy = await this.vacancyRepo.findOne({ where: { id: vacancyId } });
    if (!vacancy) throw new BadRequestException('La vacante no existe');
    if (!vacancy.isActive) throw new BadRequestException('La vacante está inactiva');

    // Check for existing application
    const already = await this.appRepo.findOne({ where: { userId: user.id, vacancyId } });
    if (already) {
      throw new BadRequestException('Ya estás postulado a esta vacante');
    }

    // Check application limit (max 3 active)
    const activeApps = await this.appRepo
      .createQueryBuilder('a')
      .innerJoin(Vacancy, 'v', 'v.id = a.vacancyId')
      .where('a.userId = :userId', { userId: user.id })
      .andWhere('v.isActive = true')
      .getCount();

    if (activeApps >= 3) {
      throw new BadRequestException('No puedes postularte a más de 3 vacantes activas');
    }

    // Ckeck vacancy capacity
    const currentApplicants = await this.appRepo.count({ where: { vacancyId } });
    if (currentApplicants >= vacancy.maxApplicants) {
      throw new BadRequestException('El cupo de la vacante está completo');
    }

    const application = this.appRepo.create({ userId: user.id, vacancyId });
    return this.appRepo.save(application);
  }

  async listAll(filters?: { vacancyId?: string; userId?: string; page?: number; limit?: number }) {
    const page = filters?.page ? Number(filters.page) : 1;
    const limit = filters?.limit ? Number(filters.limit) : 10;
    const skip = (page - 1) * limit;

    const qb = this.appRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.user', 'user')
      .leftJoinAndSelect('a.vacancy', 'vacancy')
      .orderBy('a.appliedAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (filters?.vacancyId) {
      qb.andWhere('a.vacancyId = :vacancyId', { vacancyId: filters.vacancyId });
    }
    if (filters?.userId) {
      qb.andWhere('a.userId = :userId', { userId: filters.userId });
    }

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async countByVacancy(vacancyId: string) {
    return this.appRepo.count({ where: { vacancyId } });
  }
}
