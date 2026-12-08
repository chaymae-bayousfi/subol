import { Injectable, NotFoundException } from '@nestjs/common';
import { CHECKLIST } from './checklist.data';
import { ChecklistCategory, ChecklistItem, CheckGuide } from './checklist.types';

@Injectable()
export class ChecklistService {
    findAll(): CheckGuide {
        return CHECKLIST;
    }

    findCategoryById(categoryId: number): ChecklistCategory {
        const category = CHECKLIST.lineChecker.find((c) => c.id === categoryId);
        if (!category) {
            throw new NotFoundException(`Checklist category ${categoryId} not found`);
        }
        return category;
    }

    findItem(categoryId: number, itemId: string): ChecklistItem {
        const category = this.findCategoryById(categoryId);
        const item = category.addedChecks.find((check) => check.id === itemId);
        if (!item) {
            throw new NotFoundException(`Checklist item "${itemId}" not found`);
        }
        return item;
    }
}