import { Body, Controller, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('Auth')
@Controller('auth')
/**
 * Controller for user authentication and registration.
 * Public endpoints (no guards required).
 */
export class AuthController {
  constructor(private readonly auth: AuthService) { }

  @Post('register')
  @ApiOperation({ summary: 'Registro de coder (rol por defecto)' })
  @ApiCreatedResponse({
    description: 'Usuario registrado',
    schema: {
      example: {
        success: true,
        data: { id: 'uuid', name: 'Juan', email: 'juan@mail.com', role: 'CODER' },
        message: 'Operación exitosa',
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Errores de validación' })
  /**
   * Registers a new user (coder role default).
   */
  async register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login (JWT)' })
  @ApiOkResponse({
    description: 'JWT generado',
    schema: {
      example: {
        success: true,
        data: {
          accessToken: 'jwt...',
          user: { id: 'uuid', name: 'Juan', email: 'juan@mail.com', role: 'CODER' },
        },
        message: 'Operación exitosa',
      },
    },
  })
  /**
   * Authenticates user and returns JWT.
   */
  async login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }
}
