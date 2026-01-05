import { IsDefined, IsEnum, IsInt, IsNotEmpty, IsPositive, IsString, MaxLength } from 'class-validator';
import { Modality } from '../modality.enum';

export class CreateVacancyDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(140)
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  technologies!: string;

  @IsString()
  @IsNotEmpty()
  seniority!: string;

  @IsString()
  @IsNotEmpty()
  softSkills!: string;

  @IsString()
  @IsNotEmpty()
  location!: string;

  @IsEnum(Modality)
  modality!: Modality;

  @IsString()
  @IsNotEmpty()
  salaryRange!: string;

  @IsString()
  @IsNotEmpty()
  company!: string;

  @IsInt()
  @IsPositive()
  @IsDefined()
  maxApplicants!: number;
}
