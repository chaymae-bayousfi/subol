import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../../../context/AuthContext";

type GrowthData = {
  day: string;
  count: number;
};

type AnalyticsData = {
  users: GrowthData[];
  trips: GrowthData[];
};

export default function GrowthCharts() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("AuthContext is missing");
  const { accessToken, isInitializing } = auth;

  const [data, setData] = useState<AnalyticsData>({
    users: [],
    trips: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (isInitializing || !accessToken) return;
    fetch("http://localhost:3000/admin/analytics/growth?period=7", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          throw new Error(errData?.message || "Failed to fetch analytics");
        }
        return res.json();
      })
      .then((result) => {
        setError("");
        setData(result);
      })
      .catch((err) => {
        console.error(err);
        setError(err instanceof Error ? err.message : "Failed to fetch analytics");
      })
      .finally(() => setLoading(false));
  }, [accessToken, isInitializing]);
  const showLoading = isInitializing || (Boolean(accessToken) && loading);
  const charts = [
    { title: "Trips Growth", data: data.trips, color: "#39DC8B" },
    { title: "User Growth", data: data.users, color: "#4DAAFF" },
  ];
  return (
    <section className="py-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-white">
            Growth Overview
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Activity during the last 7 days
          </p>
        </div>
        <span className="text-xs text-gray-400 bg-white/5 px-3 py-1.5 rounded-lg">
          Last 7 days
        </span>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {charts.map(chart => (
          <div key={chart.title} className="rounded-xl border border-white/10 bg-[#1D2220] 
          p-5 hover:border-white/20 transition-colors overflow-hidden">
            <div className="flex items-center gap-2 mb-5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: chart.color }} />
              <h3 className="text-sm font-semibold text-gray-200">
                {chart.title}
              </h3>
            </div>
            <div className="h-56">
              {showLoading ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-500">
                  Loading chart...
                </div>
              ) : error ? (
                <div className="h-full flex items-center justify-center text-sm text-red-400">
                  {error}
                </div>
              ) : chart.data.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-500">
                  No data available
                </div>
              ) : ( <ResponsiveContainer width="100%" height="100%"> 
                    <LineChart data={chart.data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} >
                    <CartesianGrid stroke="#ffffff" strokeOpacity={0.06} vertical={false}/>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#888", fontSize: 11 }} dy={10}/>
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#888", fontSize: 11 }} allowDecimals={false}/>
                    <Tooltip contentStyle={{
                        backgroundColor: "#252C29",
                        border: "1px solid #3A4540",
                        borderRadius: "10px",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                      itemStyle={{ color: chart.color }} labelStyle={{ color: "#aaa", marginBottom: 4 }}
                      cursor={{
                        stroke: "#ffffff",
                        strokeOpacity: 0.15,
                      }}/>
                    <Line type="monotone" dataKey="count" stroke={chart.color} strokeWidth={2.5} dot={false}
                      activeDot={{
                        r: 5,
                        fill: chart.color,
                        stroke: "#1D2220",
                        strokeWidth: 2,
                      }}/>
                  </LineChart>
                </ResponsiveContainer>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
