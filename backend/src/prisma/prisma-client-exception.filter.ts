import { ArgumentsHost , Catch, HttpStatus} from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import {Response} from "express";
import {Prisma} from "../generated/prisma/client";


@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaClientExceptionFilter extends BaseExceptionFilter{

    catch(exception : Prisma.PrismaClientKnownRequestError, host : ArgumentsHost)
    {
        const context = host.switchToHttp();
        const response = context.getResponse<Response>();
        //console.error('PRISMA ORIGINAL ERROR:', exception);
        switch(exception.code){
            case "P2002":{
                const status = HttpStatus.CONFLICT;
                response.status(status).json({
                    statusCode: status,
                    message : 'This record already exists'
                });
                break;
            }
            case "P2025" :{
                const status = HttpStatus.NOT_FOUND;
                response.status(status).json({
                    statusCode: status,
                    message : 'Record not Found'
                });
                break;
            }
            default :
            {
                super.catch(exception, host);
                break;
            }
        }
    }
}
