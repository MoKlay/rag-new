import { Module } from '@nestjs/common';
import { EmbenddingsService } from './embenddings.service';

@Module({
  providers: [EmbenddingsService],
  exports: [EmbenddingsService]
})
export class EmmbendingsModule {}
