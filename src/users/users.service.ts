import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { Role } from '@/common/types/role.enum';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) { }

  /**
   * Creates a new user with the specified role (default: CODER).
   * Checks for existing email to prevent duplicates.
   */
  async createUser(params: {
    name: string;
    email: string;
    password: string;
    role?: Role;
  }): Promise<User> {
    const existing = await this.repo.findOne({ where: { email: params.email } });
    if (existing) throw new ConflictException('El email ya está registrado');
    const user = this.repo.create({
      name: params.name,
      email: params.email,
      password: params.password,
      role: params.role ?? Role.CODER,
    });
    return this.repo.save(user);
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  /**
   * Finds user by email including password (for login).
   */
  findByEmailWithPassword(email: string) {
    return this.repo.findOne({
      where: { email },
      select: ['id', 'name', 'email', 'password', 'role'] // Explicitly select password
    });
  }

  async findByIdOrFail(id: string) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async updateRole(email: string, role: Role) {
    const user = await this.findByEmail(email);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    user.role = role;
    return this.repo.save(user);
  }
  async updatePassword(email: string, hash: string) {
    const user = await this.findByEmail(email);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    user.password = hash;
    return this.repo.save(user);
  }
}
