import { Test, TestingModule } from '@nestjs/testing';
import { VacanciesController } from '@/vacancies/vacancies.controller';
import { VacanciesService } from '@/vacancies/vacancies.service';
import { ApplicationsService } from '@/applications/applications.service';
import { CreateVacancyDto } from '@/vacancies/dto/create-vacancy.dto';
import { Modality } from '@/vacancies/modality.enum';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ApiKeyGuard } from '@/common/guards/api-key.guard';
import { JwtAuthGuard } from '@/auth/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';

describe('VacanciesController', () => {
    let controller: VacanciesController;

    const mockVacanciesService = {
        create: jest.fn(dto => Promise.resolve({ id: 'v1', ...dto })),
        findAll: jest.fn(() => Promise.resolve([{ id: 'v1' }])),
        findByIdOrFail: jest.fn(id => Promise.resolve({ id })),
        updateMaxApplicants: jest.fn(),
        setActive: jest.fn(),
    };

    const mockAppService = {
        listAll: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [VacanciesController],
            providers: [
                { provide: VacanciesService, useValue: mockVacanciesService },
                { provide: ApplicationsService, useValue: mockAppService },
                { provide: ConfigService, useValue: { get: jest.fn() } },
                { provide: Reflector, useValue: { getAllAndOverride: jest.fn() } },
            ],
        })
            .overrideGuard(ApiKeyGuard).useValue({ canActivate: () => true })
            .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
            .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
            .compile();

        controller = module.get<VacanciesController>(VacanciesController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('create', () => {
        it('should create vacancy', async () => {
            const dto: CreateVacancyDto = {
                title: 'T', description: 'D', technologies: 't', seniority: 's', softSkills: 's',
                location: 'l', modality: Modality.REMOTO, salaryRange: 's', company: 'c', maxApplicants: 5
            };
            await controller.create(dto);
            expect(mockVacanciesService.create).toHaveBeenCalledWith(dto);
        });
    });

    describe('list', () => {
        it('should list vacancies', async () => {
            await controller.list('tech', 'sen', 'true');
            expect(mockVacanciesService.findAll).toHaveBeenCalledWith({ technology: 'tech', seniority: 'sen', isActive: true });
        });
    });

    describe('get', () => {
        it('should get vacancy', async () => {
            await controller.get('v1');
            expect(mockVacanciesService.findByIdOrFail).toHaveBeenCalledWith('v1');
        });
    });

    describe('getApplications', () => {
        it('should list applications for vacancy', async () => {
            await controller.getApplications('v1', 1, 10);
            expect(mockAppService.listAll).toHaveBeenCalledWith({ vacancyId: 'v1', page: 1, limit: 10 });
        });
    });

    describe('updateMax', () => {
        it('should update max applicants', async () => {
            await controller.updateMax('v1', { maxApplicants: 50 });
            expect(mockVacanciesService.updateMaxApplicants).toHaveBeenCalledWith('v1', 50);
        });
    });

    describe('toggle', () => {
        it('should toggle active', async () => {
            await controller.toggle('v1', { isActive: false });
            expect(mockVacanciesService.setActive).toHaveBeenCalledWith('v1', false);
        });
    });

});
