import {CreateTripParticipantDto} from './create-trip-participant.dto';
import { PartialType } from '@nestjs/swagger';



export class UpdateTripParticipantDto extends PartialType(CreateTripParticipantDto) {}
