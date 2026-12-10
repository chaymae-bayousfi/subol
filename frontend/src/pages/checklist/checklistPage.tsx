import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CategoryCard from "./components/categoryCard";
import ChecklistCategory from "./components/checklistCategory";
import Progress from "./components/progress";
import SafetyNotice from "./components/safetyNotice";
import { useAuth } from "@/context/useAuth";
import PrivateAccessCard from "@/components/ui/PrivateInTrip";

interface ChecklistItem {
    id: string;
    label: string;
    checked: boolean;
}
interface ChecklistCategoryType {
    id: number;
    category: string;
    addedChecks: ChecklistItem[];
}
interface Checklist {
    warning: string;
    lineChecker: ChecklistCategoryType[];
}

export default function ChecklistPage() {
    const { id } = useParams<{ id: string }>();
    const { accessToken, isInitializing } = useAuth();
    const [checklist, setChecklist] = useState<Checklist | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [toggleError, setToggleError] = useState<string | null>(null);
    const [pendingItems, setPendingItems] = useState<Record<string, boolean>>({});
    const [hasPermission, setHasPermission] = useState(false);
    useEffect(() => {
        const fetchChecklist = async () => {
            if (isInitializing) return;
            setLoading(true);
            setError(null);
            setHasPermission(false);
            if (!id || !accessToken) {
                setError(!id ? "Trip ID is missing" : "Please log in");
                setLoading(false);
                return;
            }
            try {
                const response = await fetch(
                    `http://localhost:3000/trips/${id}/checklist/data`, {
                    headers: { Authorization: `Bearer ${accessToken}` },
                });
                if (response.status === 403) {
                    setHasPermission(true);
                    return;
                }
                if (response.status === 404) {
                    throw new Error("Trip not found");
                }
                if (response.status === 401) {
                    throw new Error("Session expired. Please log in again.");
                }
                if (!response.ok) throw new Error("Failed to fetch checklist");
                const data = await response.json();
                setChecklist(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Something went wrong");
            } finally {
                setLoading(false);
            }
        };
        fetchChecklist();
    }, [id, accessToken, isInitializing]);
    const handleToggle = async (categoryId: number, itemId: string) => {
        if (!checklist || !id || !accessToken) return;
        const itemKey = `${categoryId}:${itemId}`;
        if (pendingItems[itemKey]) return;
        const category = checklist.lineChecker.find((cat) => cat.id === categoryId);
        const item = category?.addedChecks.find((i) => i.id === itemId);
        if (!item) return;
        const newChecked = !item.checked;
        setPendingItems((prev) => ({ ...prev, [itemKey]: true }));
        setToggleError(null);
        try {
            const response = await fetch(
                `http://localhost:3000/trips/${id}/checklist/${categoryId}/items/${itemId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({ checked: newChecked }),
                }
            );
            if (response.status === 403) {
                setHasPermission(true);
                return;
            }
            if (!response.ok) throw new Error("Failed to update checklist");
            setChecklist((prev) => prev && ({...prev, lineChecker: prev.lineChecker.map((cat) =>
                    cat.id === categoryId
                        ? {
                            ...cat,
                            addedChecks: cat.addedChecks.map((i) =>
                                i.id === itemId ? { ...i, checked: newChecked } : i
                            ),
                        }
                        : cat
                ),
            }));
        } catch (err) {
            setToggleError(err instanceof Error ? err.message : "Failed to update checklist");
        } finally {
            setPendingItems((prev) => {
                const next = { ...prev };
                delete next[itemKey];
                return next;
            });
        }
    };
    if (isInitializing || loading) return <p className="p-6 text-[#898D82]">Loading checklist...</p>;
    if (hasPermission) 
        return <PrivateAccessCard
                    title="packing checklist is private"
                    description="You need to be an accepted participant of this trip to view and manage the packing checklist."
                    backTo={`/trips/${id}`} 
                    backLabel="Back to trip"/>;
    if (error) return <div className="p-6 text-red-600">{error}</div>;
    if (!checklist) return <p className="p-6">No checklist found.</p>;
    const totalItems = checklist.lineChecker.reduce((sum, cat) => sum + cat.addedChecks.length, 0);
    const completedItems = checklist.lineChecker.reduce(
        (sum, cat) => sum + cat.addedChecks.filter((item) => item.checked).length, 0
    );
    const selected = checklist.lineChecker.find((cat) => cat.id === selectedCategory);
    return (
        <div className="mx-auto max-w-9xl space-y-8 px-6 py-8">
            <div>
                <h1 className="text-3xl font-serif font-bold text-[#e1e3e1]">Trip Checklist</h1>
                <p className="mt-2 text-[#898D82]">Prepare everything you need for your adventure.</p>
            </div>
            {toggleError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {toggleError}
                </div>
            )}
            <SafetyNotice warning={checklist.warning} />
            <Progress completed={completedItems} total={totalItems} />
            {checklist.lineChecker.length === 0 ? (
                <div className="rounded-xl border border-gray-200 p-8 text-center">
                    <h2 className="text-xl font-semibold text-[#e1e3e1]">No checklist categories</h2>
                    <p className="mt-2 text-[#898D82]">There are currently no checklist categories for this trip.</p>
                </div>
            ) : !selected ? (
                <div>
                    <h2 className="mb-5 text-xl font-semibold text-[#e1e3e1]">Checklist Categories</h2>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {checklist.lineChecker.map((category) => (
                            <CategoryCard key={category.id} title={category.category} completed={category.addedChecks.filter((item) => item.checked).length}
                                total={category.addedChecks.length}
                                onClick={() => setSelectedCategory(category.id)} />
                        ))}
                    </div>
                </div>
            ) : (
                <div>
                    <button onClick={() => setSelectedCategory(null)} className="mb-5 text-sm font-semibold text-[#628365] hover:underline">
                        ← Back to categories
                    </button>
                    <ChecklistCategory
                        title={selected.category}
                        items={selected.addedChecks}
                        checkedItems={selected.addedChecks.filter((item) => item.checked).map((item) => item.id)}
                        onToggle={(itemId) => handleToggle(selected.id, itemId)}
                        onClose={() => setSelectedCategory(null)}
                    />
                </div>
            )}
        </div>
    );
}
