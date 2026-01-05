import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StandardResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((result) => {
        // Permite que los controladores retornen { data, message } o data directo
        if (result && typeof result === 'object' && 'data' in result && 'message' in result) {
          return {
            success: true,
            data: (result as any).data,
            message: (result as any).message,
          } as StandardResponse<any>;
        }

        return {
          success: true,
          data: result,
          message: 'Operación exitosa',
        } as StandardResponse<any>;
      }),
    );
  }
}
