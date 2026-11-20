import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useState, useEffect } from "react";
type GrowthData = {
  day: string;
  count: number;
};

type AnalyticsData = {
  users: GrowthData[];
  trips: GrowthData[];
};

export default function GrowthCharts() {
  const [data, setData] = useState<AnalyticsData>({
    users: [],
    trips: [],
  });
  useEffect(() => {
      fetch(`http://localhost:3000/admin/analytics/growth?period=7`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch analytics");
        return res.json();
      })
      .then(result => {
        console.log("Analytics data:", result);
        setData(result);
      })
      .catch(console.error);
    }, []);
  const charts = [
    { title: "Trips Growth", data: data.trips, color: "#39DC8B" },
    { title: "User Growth", data: data.users, color: "#4DAAFF" },
  ];
  return (
    <section className="py-5">
      <div className="flex font-serif font-bold mb-4">
        Growth for the last 7days
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {charts.map(chart => (
          <div
            key={chart.title}
            className="rounded-xl border border-white/5 bg-[#1D2220] p-5">
            <h3 className="text-lg font-semibold text-white mb-5">
              {chart.title}
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chart.data}>
                  <XAxis dataKey="day" stroke="#888" />
                  <YAxis stroke="#888" allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke={chart.color} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
