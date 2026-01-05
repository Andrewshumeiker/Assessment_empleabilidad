import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { VacanciesModule } from './vacancies/vacancies.module';
import { ApplicationsModule } from './applications/applications.module';
import { User } from './users/user.entity';
import { Vacancy } from './vacancies/vacancy.entity';
import { Application } from './applications/application.entity';
import { CommonModule } from './common/common.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: parseInt(config.get<string>('DB_PORT') ?? '5432', 10),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASS'),
        database: config.get<string>('DB_NAME'),
        entities: [User, Vacancy, Application],
        synchronize: (config.get<string>('DB_SYNC') ?? 'true') === 'true',
        logging: (config.get<string>('DB_LOGGING') ?? 'false') === 'true',
      }),
    }),
    UsersModule,
    AuthModule,
    VacanciesModule,
    VacanciesModule,
    ApplicationsModule,
    CommonModule,
  ],
})
export class AppModule { }
