
import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";

import CategoryCard from "./components/categoryCard";
import ChecklistCategory from "./components/checklistCategory";
import Progress from "./components/progress";
import SafetyNotice from "./components/safetyNotice";
import { AuthContext } from "../../context/AuthContext";

interface ChecklistItemWithProgress {
    id: string;
    label: string;
    checked: boolean;
}

interface ChecklistCategoryWithProgress {
    id: number;
    category: string;
    addedChecks: ChecklistItemWithProgress[];
}

interface ChecklistWithProgress {
    warning: string;
    lineChecker: ChecklistCategoryWithProgress[];
}

export default function ChecklistPage() {
    const { id } = useParams<{ id: string }>();

    const auth = useContext(AuthContext);

    if (!auth) {
        throw new Error("AuthContext is missing");
    }

    const { accessToken, isInitializing } = auth;

    const [checklist, setChecklist] =
        useState<ChecklistWithProgress | null>(null);

    const [selectedCategory, setSelectedCategory] =
        useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updatingItems, setUpdatingItems] = useState<string[]>([]);

    // Fetch checklist
    useEffect(() => {
        const controller = new AbortController();

        const fetchChecklist = async () => {
            if (isInitializing) return;

            if (!id) {
                setError("Trip ID is missing");
                setLoading(false);
                return;
            }

            if (!accessToken) {
                setError("Please log in to view your checklist");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);
                setChecklist(null);
                setSelectedCategory(null);

                const response = await fetch(
                    `http://localhost:3000/trips/${id}/checklist/data`,
                    {
                        method: "GET",
                        signal: controller.signal,
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            "Content-Type": "application/json",
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        response.status === 401
                            ? "Unauthorized. Please log in again."
                            : response.status === 403
                            ? "You don't have permission to access this checklist."
                            : `Failed to fetch checklist (${response.status})`
                    );
                }

                const data: ChecklistWithProgress =
                    await response.json();

                if (!data || !Array.isArray(data.lineChecker)) {
                    throw new Error("Invalid checklist data");
                }

                setChecklist(data);
            } catch (err) {
                if (
                    err instanceof Error &&
                    err.name === "AbortError"
                ) {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong"
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchChecklist();

        return () => controller.abort();

    }, [id, accessToken, isInitializing]);

    // Toggle checklist item
    const handleToggle = async (
        categoryId: number,
        itemId: string
    ) => {
        if (!checklist || !id || !accessToken) return;

        const updateKey = `${categoryId}-${itemId}`;

        if (updatingItems.includes(updateKey)) return;

        const category = checklist.lineChecker.find(
            (cat) => cat.id === categoryId
        );

        const item = category?.addedChecks.find(
            (i) => i.id === itemId
        );

        if (!item) return;

        const newChecked = !item.checked;

        setUpdatingItems((prev) => [...prev, updateKey]);

        try {
            const response = await fetch(
                `http://localhost:3000/trips/${id}/checklist/${categoryId}/items/${itemId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({
                        checked: newChecked,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(
                    response.status === 401
                        ? "Unauthorized. Please log in again."
                        : response.status === 403
                        ? "You don't have permission to update this item."
                        : `Failed to update checklist item (${response.status})`
                );
            }

            setChecklist((prev) => {
                if (!prev) return prev;

                return {
                    ...prev,
                    lineChecker: prev.lineChecker.map((cat) =>
                        cat.id === categoryId
                            ? {
                                  ...cat,
                                  addedChecks: cat.addedChecks.map(
                                      (i) =>
                                          i.id === itemId
                                              ? {
                                                    ...i,
                                                    checked: newChecked,
                                                }
                                              : i
                                  ),
                              }
                            : cat
                    ),
                };
            });

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to update checklist item"
            );
        } finally {
            setUpdatingItems((prev) =>
                prev.filter((key) => key !== updateKey)
            );
        }
    };

    // Loading state
    if (isInitializing || loading) {
        return (
            <p className="p-6 text-[#898D82]">
                Loading checklist...
            </p>
        );
    }

    // Error state
    if (error && !checklist) {
        return (
            <div className="p-6">
                <p className="text-red-600">{error}</p>

                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-[#628365] px-4 py-2 text-white hover:bg-[#506d53]"
                >
                    Try again
                </button>
            </div>
        );
    }

    if (!checklist) {
        return (
            <p className="p-6">
                No checklist found.
            </p>
        );
    }

    // Calculate progress
    const totalItems = checklist.lineChecker.reduce(
        (sum, cat) => sum + cat.addedChecks.length,
        0
    );

    const completedItems = checklist.lineChecker.reduce(
        (sum, cat) =>
            sum +
            cat.addedChecks.filter((item) => item.checked).length,
        0
    );

    const selected = checklist.lineChecker.find(
        (cat) => cat.id === selectedCategory
    );

    return (
        <div className="mx-auto max-w-9xl space-y-8 px-6 py-8">

            <div>
                <h1 className="text-3xl font-serif font-bold text-[#293D30]">
                    Trip Checklist
                </h1>

                <p className="mt-2 text-[#898D82]">
                    Prepare everything you need for your adventure.
                </p>
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}

                    <button
                        onClick={() => setError(null)}
                        className="ml-3 font-semibold underline"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            <SafetyNotice warning={checklist.warning} />

            <Progress
                completed={completedItems}
                total={totalItems}
            />

            {checklist.lineChecker.length === 0 ? (
                <div className="rounded-xl border border-gray-200 p-8 text-center">
                    <h2 className="text-xl font-semibold text-[#293D30]">
                        No checklist categories
                    </h2>

                    <p className="mt-2 text-[#898D82]">
                        There are currently no checklist categories for this trip.
                    </p>
                </div>
            ) : !selected ? (
                <div>
                    <h2 className="mb-5 text-xl font-semibold text-[#293D30]">
                        Checklist Categories
                    </h2>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {checklist.lineChecker.map((category) => {
                            const completed =
                                category.addedChecks.filter(
                                    (item) => item.checked
                                ).length;

                            return (
                                <CategoryCard
                                    key={category.id}
                                    title={category.category}
                                    completed={completed}
                                    total={category.addedChecks.length}
                                    onClick={() =>
                                        setSelectedCategory(category.id)
                                    }
                                />
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div>
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className="mb-5 text-sm font-semibold text-[#628365] hover:underline"
                    >
                        ← Back to categories
                    </button>

                    <ChecklistCategory
                        title={selected.category}
                        items={selected.addedChecks}
                        checkedItems={selected.addedChecks
                            .filter((item) => item.checked)
                            .map((item) => item.id)}
                        onToggle={(itemId) =>
                            handleToggle(selected.id, itemId)
                        }
                        onClose={() =>
                            setSelectedCategory(null)
                        }
                    />
                </div>
            )}
        </div>
    );
}
