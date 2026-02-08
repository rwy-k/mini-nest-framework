import { ExceptionFilter, ArgumentsHost } from '../../../types';
import { HttpException } from '../../../common/errors';
import { Catch } from '../../../common/filters.decorators';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const response = host.getResponse();
    
    response.status(exception.statusCode).json({
      success: false,
      statusCode: exception.statusCode,
      message: exception.message,
      timestamp: new Date().toISOString(),
    });
  }
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost): void {
    const response = host.getResponse();
    
    console.error('Unhandled exception:', exception);
    
    response.status(500).json({
      success: false,
      statusCode: 500,
      message: 'Internal Server Error',
      timestamp: new Date().toISOString(),
    });
  }
}

