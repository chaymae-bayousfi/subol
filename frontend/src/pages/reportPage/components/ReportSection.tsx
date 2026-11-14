import { useState } from "react";
import { Search, Eye } from "lucide-react";
import { reports } from "./data"

export default function ReportSection() {
    const [search, setSearch] = useState("");
    const filteredReports = reports.filter((report) =>
        report.reporter.toLowerCase().includes(search.toLowerCase()) ||
        report.reportedUser.toLowerCase().includes(search.toLowerCase()) ||
        report.type.toLowerCase().includes(search.toLowerCase())
    );
    return (
        <section className="rounded-xl border border-white/5 bg-[#1D2220] p-5">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <h2 className="text-lg font-semibold text-white">
                    Submitted Reports
                </h2>
                <div className="relative sm:w-72">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                    <input type="text" placeholder="Search reports..." value={search} onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-[#141815] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-stone-500 focus:border-[#315C45]"/>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                    <thead>
                        <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-stone-500">
                            <th className="px-4 py-4">Reporter</th>
                            <th className="px-4 py-4">Reported User</th>
                            <th className="px-4 py-4">Type</th>
                            <th className="px-4 py-4">Date</th>
                            <th className="px-4 py-4">Status</th>
                            <th className="px-4 py-4">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredReports.map((report) => (
                            <tr key={report.id} className="border-b border-white/5 hover:bg-white/[0.02]" >
                                <td className="px-4 py-4 text-sm text-white">
                                    {report.reporter}
                                </td>
                                <td className="px-4 py-4 text-sm text-stone-300">
                                    {report.reportedUser}
                                </td>
                                <td className="px-4 py-4 text-sm text-stone-300">
                                    {report.type}
                                </td>
                                <td className="px-4 py-4 text-sm text-stone-400">
                                    {report.date}
                                </td>
                                <td className="px-4 py-4">
                                    <span className={`rounded-full px-3 py-1 text-xs ${
                                        report.status === "PENDING"
                                            ? "bg-[#3A3020] text-[#E9B96E]"
                                            : "bg-[#123B2A] text-[#19D98B]"
                                    }`}>
                                        {report.status}
                                    </span>
                                </td>
                                <td className="px-4 py-4">
                                    <button className="flex items-center gap-2 text-sm text-[#A8B89A] hover:text-white">
                                        <Eye size={16} />
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filteredReports.length === 0 && (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-sm text-stone-500">
                                    No reports found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
