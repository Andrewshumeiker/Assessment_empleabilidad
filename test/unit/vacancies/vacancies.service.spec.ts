import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { VacanciesService } from '@/vacancies/vacancies.service';
import { Vacancy } from '@/vacancies/vacancy.entity';
import { CreateVacancyDto } from '@/vacancies/dto/create-vacancy.dto';
import { Modality } from '@/vacancies/modality.enum';

describe('VacanciesService', () => {
  let service: VacanciesService;

  const mockQueryBuilder = {
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
  };

  const mockRepo = {
    create: jest.fn((dto) => dto),
    save: jest.fn((vacancy) => Promise.resolve({ id: 'uuid', ...vacancy })),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VacanciesService,
        {
          provide: getRepositoryToken(Vacancy),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<VacanciesService>(VacanciesService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a vacancy successfully', async () => {
      const dto: CreateVacancyDto = {
        title: 'Backend Dev',
        description: 'Desc',
        technologies: 'NestJS',
        seniority: 'Junior',
        softSkills: 'Teamwork',
        location: 'Remote',
        modality: Modality.REMOTO,
        salaryRange: '3M',
        company: 'Riwi',
        maxApplicants: 5,
      };

      const result = await service.create(dto);
      expect(result).toEqual(expect.objectContaining(dto));
      expect(mockRepo.create).toHaveBeenCalledWith(expect.objectContaining({ isActive: true }));
      expect(mockRepo.save).toHaveBeenCalled();
    });

    it('should throw error if maxApplicants is missing', async () => {
      const dto = { title: 'No Limit' } as CreateVacancyDto;
      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return all vacancies with no filters', async () => {
      mockQueryBuilder.getMany.mockResolvedValue(['vac1', 'vac2']);
      const result = await service.findAll();
      expect(result).toHaveLength(2);
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalled();
    });

    it('should apply filters', async () => {
      mockQueryBuilder.getMany.mockResolvedValue([]);
      await service.findAll({ technology: 'Nest', seniority: 'Senior', isActive: true });
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledTimes(3);
    });
  });

  describe('findByIdOrFail', () => {
    it('should return a vacancy if found', async () => {
      const vac = { id: 'v1' };
      mockRepo.findOne.mockResolvedValue(vac);
      const result = await service.findByIdOrFail('v1');
      expect(result).toEqual(vac);
    });

    it('should throw NotFoundException if not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(service.findByIdOrFail('bad-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateMaxApplicants', () => {
    it('should update max applicants', async () => {
      const vac = { id: 'v1', maxApplicants: 5 };
      mockRepo.findOne.mockResolvedValue(vac);

      await service.updateMaxApplicants('v1', 10);
      expect(vac.maxApplicants).toBe(10);
      expect(mockRepo.save).toHaveBeenCalledWith(vac);
    });

    it('should throw error if invalid number', async () => {
      mockRepo.findOne.mockResolvedValue({ id: 'v1' });
      await expect(service.updateMaxApplicants('v1', 0)).rejects.toThrow(BadRequestException);
    });
  });

  describe('setActive', () => {
    it('should toggle active status', async () => {
      const vac = { id: 'v1', isActive: true };
      mockRepo.findOne.mockResolvedValue(vac);

      await service.setActive('v1', false);
      expect(vac.isActive).toBe(false);
      expect(mockRepo.save).toHaveBeenCalledWith(vac);
    });
  });
});
