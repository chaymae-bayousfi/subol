import { Injectable }  from '@nestjs/common';
import { PrismaService } from "../prisma/prisma.service";


@Injectable()
export class DestinationsService{
    constructor(private readonly prisma:PrismaService,){}
    findAll(){

    }
}