import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UsersService } from '@/users/users.service';
import { User } from '@/users/user.entity';
import { Role } from '@/common/types/role.enum';

describe('UsersService', () => {
    let service: UsersService;

    const mockRepo = {
        findOne: jest.fn(),
        create: jest.fn((dto) => dto),
        save: jest.fn((user) => Promise.resolve({ id: 'uuid', ...user })),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: getRepositoryToken(User),
                    useValue: mockRepo,
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
        jest.clearAllMocks();
    });

    describe('createUser', () => {
        it('should create user successfully', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            const dto = { name: 'Test', email: 'test@mail.com', password: '123' };
            const res = await service.createUser(dto);
            expect(res).toEqual(expect.objectContaining(dto));
            expect(mockRepo.save).toHaveBeenCalled();
        });

        it('should throw conflict if email exists', async () => {
            mockRepo.findOne.mockResolvedValue({ id: 'u1' });
            const dto = { name: 'Test', email: 'exist@mail.com', password: '123' };
            await expect(service.createUser(dto)).rejects.toThrow(ConflictException);
        });
    });

    describe('findByEmail', () => {
        it('should return user', async () => {
            mockRepo.findOne.mockResolvedValue({ id: 'u1' });
            const res = await service.findByEmail('test@mail.com');
            expect(res).toEqual({ id: 'u1' });
        });
    });

    describe('findByIdOrFail', () => {
        it('should return user if found', async () => {
            mockRepo.findOne.mockResolvedValue({ id: 'u1' });
            const res = await service.findByIdOrFail('u1');
            expect(res).toBeDefined();
        });

        it('should throw NotFoundException', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.findByIdOrFail('bad')).rejects.toThrow(NotFoundException);
        });
    });

    describe('updateRole', () => {
        it('should update role', async () => {
            const user = { id: 'u1', role: Role.CODER };
            mockRepo.findOne.mockResolvedValue(user);
            await service.updateRole('mail', Role.ADMIN);
            expect(user.role).toBe(Role.ADMIN);
            expect(mockRepo.save).toHaveBeenCalledWith(user);
        });

        it('should throw if user not found', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.updateRole('mail', Role.ADMIN)).rejects.toThrow(NotFoundException);
        });
    });

    describe('updatePassword', () => {
        it('should update password', async () => {
            const user = { id: 'u1', password: 'old' };
            mockRepo.findOne.mockResolvedValue(user);
            await service.updatePassword('mail', 'newhash');
            expect(user.password).toBe('newhash');
            expect(mockRepo.save).toHaveBeenCalledWith(user);
        });

        it('should throw if user not found', async () => {
            mockRepo.findOne.mockResolvedValue(null);
            await expect(service.updatePassword('mail', 'new')).rejects.toThrow(NotFoundException);
        });
    });
});
