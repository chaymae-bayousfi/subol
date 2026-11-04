import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { SafetyService } from './safety.service';
import type { SafetyGuide } from './safety.service';

@Controller('safety')
export class SafetyController {
  constructor(private readonly safetyService: SafetyService) {}

  @Get()
  getAllGuides(): SafetyGuide[] {
    return this.safetyService.findAll();
  }

  @Get(':id')
  getGuideById(@Param('id') id: string): SafetyGuide {
    const guide = this.safetyService.findById(id);
    if (!guide) {
      throw new NotFoundException(`Safety guide with ID '${id}' not found`);
    }
    return guide;
  }
}