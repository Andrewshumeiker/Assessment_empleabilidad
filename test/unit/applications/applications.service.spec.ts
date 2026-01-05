import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApplicationsService } from '@/applications/applications.service';
import { Application } from '@/applications/application.entity';
import { Vacancy } from '@/vacancies/vacancy.entity';
import { Role } from '@/common/types/role.enum';

describe('ApplicationsService', () => {
  let service: ApplicationsService;

  const vacancyRepo = {
    findOne: jest.fn(),
  };

  const qb = {
    innerJoin: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getCount: jest.fn(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };

  const appRepo = {
    findOne: jest.fn(),
    count: jest.fn(),
    create: jest.fn((x) => x),
    save: jest.fn(async (x) => ({ id: 'a1', ...x })),
    createQueryBuilder: jest.fn(() => qb),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        { provide: getRepositoryToken(Application), useValue: appRepo },
        { provide: getRepositoryToken(Vacancy), useValue: vacancyRepo },
      ],
    }).compile();

    service = moduleRef.get(ApplicationsService);
    jest.clearAllMocks();
  });

  it('should create application when rules are satisfied', async () => {
    vacancyRepo.findOne.mockResolvedValue({ id: 'v1', isActive: true, maxApplicants: 2 });
    appRepo.findOne.mockResolvedValue(null);
    qb.getCount.mockResolvedValue(1); // user has 1 active application
    appRepo.count.mockResolvedValue(1); // vacancy has 1 applicant

    const result = await service.apply({ id: 'u1', role: Role.CODER }, 'v1');
    expect(result).toMatchObject({ userId: 'u1', vacancyId: 'v1' });
    expect(appRepo.save).toHaveBeenCalled();
  });

  it('should block duplicate application', async () => {
    vacancyRepo.findOne.mockResolvedValue({ id: 'v1', isActive: true, maxApplicants: 2 });
    appRepo.findOne.mockResolvedValue({ id: 'existing' });

    await expect(service.apply({ id: 'u1', role: Role.CODER }, 'v1'))
      .rejects.toThrow('Ya estás postulado a esta vacante');
  });

  it('should block when vacancy is full', async () => {
    vacancyRepo.findOne.mockResolvedValue({ id: 'v1', isActive: true, maxApplicants: 1 });
    appRepo.findOne.mockResolvedValue(null);
    qb.getCount.mockResolvedValue(0);
    appRepo.count.mockResolvedValue(1);

    await expect(service.apply({ id: 'u1', role: Role.CODER }, 'v1'))
      .rejects.toThrow('El cupo de la vacante está completo');
  });

  it('should block when user exceeds 3 active applications', async () => {
    vacancyRepo.findOne.mockResolvedValue({ id: 'v1', isActive: true, maxApplicants: 10 });
    appRepo.findOne.mockResolvedValue(null);
    qb.getCount.mockResolvedValue(3);

    await expect(service.apply({ id: 'u1', role: Role.CODER }, 'v1'))
      .rejects.toThrow('No puedes postularte a más de 3 vacantes activas');
  });
  it('should list applications with pagination', async () => {
    qb.getManyAndCount.mockResolvedValue([[{ id: 'a1' }], 1]);

    const result = await service.listAll({ page: 1, limit: 10 });

    expect(qb.leftJoinAndSelect).toHaveBeenCalled();
    expect(qb.skip).toHaveBeenCalledWith(0);
    expect(qb.take).toHaveBeenCalledWith(10);
    expect(result.data).toHaveLength(1);
    expect(result.meta.total).toBe(1);
  });
});
