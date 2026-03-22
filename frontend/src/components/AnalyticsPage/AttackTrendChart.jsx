import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid
} from "recharts";

const AttackTrendChart = () => {

    const [data, setData] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchTrend();
        const interval = setInterval(fetchTrend, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchTrend = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/analytics/trend",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            const apiData = res.data;

            // Create complete 24-hour dataset
            const fullDay = [];

            for (let i = 0; i < 24; i++) {

                const hour = i.toString().padStart(2, "0") + ":00";

                const existing = apiData.find(item => item.time === hour);

                fullDay.push({
                    time: hour,
                    count: existing ? Number(existing.count) : 0
                });

            }

            setData(fullDay);

        } catch (err) {
            console.error("Error fetching trend:", err);
        }

    };

    return (

        <div>

            <h3 style={{ marginBottom: "10px", textAlign: "center", width: "100%" }}>Attack Trend</h3>

            <ResponsiveContainer width="100%" height={320}>

                <AreaChart data={data}>

                    <defs>

                        {/* Gradient Fill */}
                        <linearGradient id="attackGradient" x1="0" y1="0" x2="0" y2="1">

                            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.6} />
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />

                        </linearGradient>

                    </defs>

                    <CartesianGrid
                        stroke="#1f2937"
                        strokeDasharray="3 3"
                    />

                    <XAxis
                        dataKey="time"
                        stroke="#9ca3af"
                        interval={1}   // show every 2 hours for readability
                    />

                    <YAxis
                        stroke="#9ca3af"
                        allowDecimals={false}
                    />

                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#020617",
                            border: "1px solid #334155",
                            borderRadius: "6px",
                            color: "#fff"
                        }}
                        formatter={(value) => [`${value} attacks`, "Events"]}
                        labelFormatter={(label) => `Hour: ${label}`}
                    />

                    <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#3b82f6"
                        fill="url(#attackGradient)"
                        strokeWidth={3}
                        dot={{
                            r: 4,
                            fill: "#3b82f6",
                            stroke: "#0f172a",
                            strokeWidth: 2
                        }}
                        activeDot={{ r: 6 }}
                    />

                </AreaChart>

            </ResponsiveContainer>

        </div>

    );

};

export default AttackTrendChart;