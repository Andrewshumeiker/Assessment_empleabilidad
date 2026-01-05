import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Application } from '@/applications/application.entity';
import { Modality } from './modality.enum';

@Entity('vacancies')
export class Vacancy {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 140 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  /**
   * Tecnologías requeridas (simple CSV). Extra: podría normalizarse con una tabla aparte.
   */
  @Column({ type: 'varchar', length: 300 })
  technologies!: string;

  @Column({ type: 'varchar', length: 60 })
  seniority!: string;

  @Column({ type: 'varchar', length: 240 })
  softSkills!: string;

  @Column({ type: 'varchar', length: 60 })
  location!: string;

  @Column({ type: 'enum', enum: Modality })
  modality!: Modality;

  @Column({ type: 'varchar', length: 120 })
  salaryRange!: string;

  @Column({ type: 'varchar', length: 120 })
  company!: string;

  @Column({ type: 'int' })
  maxApplicants!: number;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => Application, (a) => a.vacancy)
  applications!: Application[];
}
