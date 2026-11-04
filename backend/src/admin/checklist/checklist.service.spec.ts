import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ChecklistService } from './checklist.service';

describe('ChecklistService', () => {
    let service: ChecklistService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [ChecklistService],
        }).compile();

        service = module.get<ChecklistService>(ChecklistService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('returns the full checklist', () => {
        const result = service.findAll();
        expect(result.lineChecker.length).toBeGreaterThan(0);
        expect(result.warning).toBeDefined();
    });

    it('finds a category by id', () => {
        expect(service.findCategoryById(1).id).toBe(1);
    });

    it('throws for an unknown category', () => {
        expect(() => service.findCategoryById(999)).toThrow(NotFoundException);
    });

    it('finds an item', () => {
        expect(service.findItem(1, 'phone').id).toBe('phone');
    });

    it('throws for an unknown item', () => {
        expect(() => service.findItem(1, 'nope')).toThrow(NotFoundException);
    });
});