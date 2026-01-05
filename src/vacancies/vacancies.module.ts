import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vacancy } from './vacancy.entity';
import { VacanciesService } from './vacancies.service';
import { VacanciesController } from './vacancies.controller';
import { ApplicationsModule } from '@/applications/applications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Vacancy]),
    ApplicationsModule,
  ],
  providers: [VacanciesService],
  controllers: [VacanciesController],
  exports: [VacanciesService, TypeOrmModule],
})
export class VacanciesModule { }
