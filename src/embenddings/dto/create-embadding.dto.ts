import { IsString } from 'class-validator';

export class CreateEmbeddingDto {
  @IsString()
  text!: string;
}