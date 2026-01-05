import { IsInt, IsPositive } from 'class-validator';

export class UpdateMaxApplicantsDto {
  @IsInt()
  @IsPositive()
  maxApplicants!: number;
}
