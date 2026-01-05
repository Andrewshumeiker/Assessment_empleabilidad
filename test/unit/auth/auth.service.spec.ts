import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from '@/auth/auth.service';
import { UsersService } from '@/users/users.service';
import { Role } from '@/common/types/role.enum';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs', () => ({
    hash: jest.fn().mockResolvedValue('hashed_pw'),
    compare: jest.fn().mockResolvedValue(true),
}));

describe('AuthService', () => {
    let service: AuthService;

    const mockUsers = {
        createUser: jest.fn((dto) => Promise.resolve({ id: 'u1', ...dto })),
        findByEmail: jest.fn(),
    };

    const mockJwt = {
        signAsync: jest.fn().mockResolvedValue('token_jwt'),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                { provide: UsersService, useValue: mockUsers },
                { provide: JwtService, useValue: mockJwt },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        jest.clearAllMocks();
    });

    describe('register', () => {
        it('should register coder', async () => {
            const dto = { name: 'Test', email: 'mail', password: '123' };
            const res = await service.register(dto);
            expect(res).toBeDefined();
            expect(mockUsers.createUser).toHaveBeenCalledWith(expect.objectContaining({ password: 'hashed_pw', role: Role.CODER }));
        });
    });

    describe('login', () => {
        it('should return token on success', async () => {
            mockUsers.findByEmail.mockResolvedValue({ id: 'u1', email: 'mail', password: 'hash_real', role: Role.CODER });
            // bcrypt.compare mocked to return true

            const res = await service.login('mail', '123');
            expect(res).toHaveProperty('accessToken', 'token_jwt');
            expect(mockJwt.signAsync).toHaveBeenCalled();
        });

        it('should throw if user not found', async () => {
            mockUsers.findByEmail.mockResolvedValue(null);
            await expect(service.login('mail', '123')).rejects.toThrow(UnauthorizedException);
        });

        it('should throw if password mismatch', async () => {
            mockUsers.findByEmail.mockResolvedValue({ id: 'u1', password: 'hash' });
            (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);

            await expect(service.login('mail', 'wrong')).rejects.toThrow(UnauthorizedException);
        });
    });
});
