import { Module } from '@nestjs/common';
import { ApiKeyGuard } from './guards/api-key.guard';
import { RolesGuard } from './guards/roles.guard';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [ConfigModule],
    providers: [ApiKeyGuard, RolesGuard],
    exports: [ApiKeyGuard, RolesGuard],
})
export class CommonModule { }
