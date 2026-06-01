import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ParserModule } from './parser/parser.module';
import { EmmbendingsModule } from './embenddings/embenddings.module';

@Module({
  imports: [ParserModule, EmmbendingsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
