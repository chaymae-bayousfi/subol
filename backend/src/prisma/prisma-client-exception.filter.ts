
import { ArgumentsHost, Catch, HttpStatus } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Response } from 'express';
import { Prisma } from '../generated/prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaClientExceptionFilter extends BaseExceptionFilter {
	catch(
		exception: Prisma.PrismaClientKnownRequestError,
		host: ArgumentsHost,)
	{

		const response = host.switchToHttp().getResponse<Response>();

		console.error('PRISMA ORIGINAL ERROR:', {
		code: exception.code,
		message: exception.message,
		meta: exception.meta,
		});

		let status = HttpStatus.INTERNAL_SERVER_ERROR;
		let message = 'Internal server error';

		switch (exception.code) {
		case 'P2002':
			status = HttpStatus.CONFLICT;
			message = 'This record already exists';
			break;

		case 'P2025':
			status = HttpStatus.NOT_FOUND;
			message = 'Record not found';
			break;

		case 'P2003':
			status = HttpStatus.BAD_REQUEST;
			message = 'Invalid relation: a related record does not exist';
			break;
		}

		response.status(status).json({
		statusCode: status,
		message,
		});
	}
}
