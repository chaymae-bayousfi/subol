import { Lock } from "lucide-react";
import { useParams, Link } from "react-router-dom";

export default function AccessDeniedPage() {
  const { id } = useParams<{ id: string }>();
    return (
        <div className="w-full max-w-8xl rounded-2xl border border-[#323534] bg-[#191c1b] px-12 py-14 text-center shadow-xl">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#282b29]">
                    <Lock size={34} className="text-[#accfb6]" />
                </div>
                <h2 className="text-2xl font-serif">
                    Access Restricted
                </h2>
                <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#8c928c]">
                    You don't have permission to access this page. Only the trip participants can view and manage this checklist.
                </p>
                <Link to={`/trips/${id}`} className="mt-8 inline-flex items-center justify-center rounded-full bg-[#accfb6] px-7 py-3 text-sm font-medium text-[#111413] transition hover:bg-[#bdddc5]">
                    Back to trip
                </Link>
            </div>
    );
}
