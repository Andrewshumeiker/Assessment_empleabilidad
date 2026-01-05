import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { UsersService } from '@/users/users.service';
import { Role } from '@/common/types/role.enum';
import * as bcrypt from 'bcryptjs';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
  const users = app.get(UsersService);


  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@riwi.local';
  const managerEmail = process.env.SEED_MANAGER_EMAIL ?? 'gestor@riwi.local';
  const password = process.env.SEED_DEFAULT_PASSWORD ?? '1234';
  const hash = await bcrypt.hash(password, 10);

  const ensure = async (email: string, role: Role, name: string) => {
    const existing = await users.findByEmail(email);
    if (existing) {
      // Force update password and role
      await users.updateRole(email, role);
      await users.updatePassword(email, hash);
      return;
    }
    await users.createUser({ name, email, password: hash, role });
  };

  await ensure(adminEmail, Role.ADMIN, 'Admin Riwi');
  await ensure(managerEmail, Role.GESTOR, 'Gestor Riwi');

  await app.close();
  // eslint-disable-next-line no-console
  console.log('Seed completado');
  console.log(`Admin: ${adminEmail}`);
  console.log(`Gestor: ${managerEmail}`);
  console.log(`Password: ${password}`);
}

seed().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
