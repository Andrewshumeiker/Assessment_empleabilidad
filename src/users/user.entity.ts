import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from '@/common/types/role.enum';
import { Application } from '@/applications/application.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 160, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 200, select: false })
  password!: string;

  @Column({ type: 'enum', enum: Role, default: Role.CODER })
  role!: Role;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => Application, (a) => a.user)
  applications!: Application[];
}
