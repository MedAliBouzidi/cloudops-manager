import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { QueryFailedError } from 'typeorm';

@Catch(QueryFailedError)
export class TypeOrmExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(TypeOrmExceptionFilter.name);

  catch(exception: QueryFailedError & { code?: string }, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected database error occurred.';

    switch (exception.code) {
      case 'ER_DUP_ENTRY':
        status = HttpStatus.CONFLICT;

        const info = exception.message.match(/Duplicate entry '(.+?)' for key '(.+?)\.(.+?)'/);
        message = info
          ? `The ${info[2].slice(0, -1)} with value ${info[1]} already exists.`
          : 'Resource already exists.';

        break;
      case 'ER_NO_REFERENCED_ROW_2':
        status = HttpStatus.BAD_REQUEST;
        message = 'Referenced resource does not exist.';
        break;
      default:
        this.logger.error(exception.message, exception.stack);
    }

    res.status(status).json({ statusCode: status, message });
  }
}