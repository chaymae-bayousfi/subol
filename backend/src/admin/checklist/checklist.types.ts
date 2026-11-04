export interface ChecklistItem {
    id: string;
    label: string;
}

export interface ChecklistCategory {
    id: number;
    category: string;
    addedChecks: ChecklistItem[];
}

export interface CheckGuide {
    warning: string;
    lineChecker: ChecklistCategory[];
}

export interface ChecklistItemWithProgress extends ChecklistItem {
    checked: boolean;
}

export interface ChecklistCategoryWithProgress {
    id: number;
    category: string;
    addedChecks: ChecklistItemWithProgress[];
}

export interface ChecklistWithProgress {
    warning: string;
    lineChecker: ChecklistCategoryWithProgress[];
    customItems: {
        id: string;
        categoryId: number;
        label: string;
        checked: boolean;
    }[];
}
