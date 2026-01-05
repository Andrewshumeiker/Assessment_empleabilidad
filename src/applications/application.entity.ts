import {
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  Column,
  Index,
  JoinColumn,
} from 'typeorm';
import { User } from '@/users/user.entity';
import { Vacancy } from '@/vacancies/vacancy.entity';

@Entity('applications')
@Unique(['userId', 'vacancyId'])
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  userId!: string;

  @Index()
  @Column({ type: 'uuid' })
  vacancyId!: string;

  @CreateDateColumn()
  appliedAt!: Date;

  @ManyToOne(() => User, (u) => u.applications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @ManyToOne(() => Vacancy, (v) => v.applications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'vacancyId' })
  vacancy!: Vacancy;
}
