import {CreateTripParticipant} from './create-trip-participant.dto';
import { PartialType } from '@nestjs/swagger';



export class UpdateTripParticipant extends PartialType(CreateTripParticipant) {}
