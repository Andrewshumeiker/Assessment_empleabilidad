import { IsUUID } from 'class-validator';

export class ApplyDto {
  @IsUUID()
  vacancyId!: string;
}
