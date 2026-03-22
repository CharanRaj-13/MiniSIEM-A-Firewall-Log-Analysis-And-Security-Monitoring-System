import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    PieChart,
    Pie,
    Tooltip,
    Cell,
    ResponsiveContainer
} from "recharts";

// 🎯 Smart color resolver
const getAttackColor = (type) => {

    const t = type.toLowerCase();

    if (t.includes("brute")) return "#ef4444";        // 🔴 critical
    if (t.includes("dos")) return "#dc2626";          // 🔴 darker red
    if (t.includes("scan")) return "#f59e0b";         // 🟠 warning
    if (t.includes("port")) return "#f97316";         // 🟠
    if (t.includes("threat")) return "#a855f7";       // 🟣 advanced
    if (t.includes("external")) return "#3b82f6";     // 🔵 external
    if (t.includes("sensitive")) return "#eab308";    // 🟡 attention
    if (t.includes("normal")) return "#22c55e";       // 🟢 safe

    return "#6b7280"; // default grey
};

const AttackTypesChart = () => {

    const [attacks, setAttacks] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchAttackTypes();
        const interval = setInterval(fetchAttackTypes, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchAttackTypes = async () => {
        try {
            const res = await axios.get(
                "http://localhost:5000/api/analytics/attack-types",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            const total = res.data.reduce((sum, item) => sum + item.count, 0);

            const formatted = res.data.map(item => ({
                ...item,
                percentage: ((item.count / total) * 100).toFixed(1)
            }));

            setAttacks(formatted);

        } catch (err) {
            console.error("Attack Types Error:", err);
        }
    };

    return (

        <div>

            <h3 style={{ marginBottom: "12px", textAlign: "center" }}>
                Attack Types
            </h3>

            <ResponsiveContainer width="100%" height={230}>
                <PieChart>

                    <Pie
                        data={attacks}
                        dataKey="count"
                        nameKey="type"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={3}
                    >

                        {attacks.map((entry, index) => (
                            <Cell
                                key={index}
                                fill={getAttackColor(entry.type)}
                            />
                        ))}

                    </Pie>

                    <Tooltip
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                const data = payload[0].payload;

                                return (
                                    <div
                                        style={{
                                            background: "#020617",
                                            border: "1px solid #1f2937",
                                            padding: "10px 14px",
                                            borderRadius: "8px",
                                            color: "white",
                                            fontSize: "13px",
                                            boxShadow: "0 0 10px rgba(0,0,0,0.4)"
                                        }}
                                    >
                                        <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
                                            {data.type}
                                        </div>

                                        <div style={{ color: "#9ca3af" }}>
                                            Events: {data.count}
                                        </div>

                                        <div style={{ color: "#22c55e" }}>
                                            {data.percentage}%
                                        </div>
                                    </div>
                                );
                            }
                            return null;
                        }}
                    />

                </PieChart>
            </ResponsiveContainer>

            {/* 🔥 Legend */}
            <div className="protocol-legend">

                {attacks.map((item, index) => (

                    <div key={index} className="legend-item">

                        <span
                            className="legend-color"
                            style={{
                                backgroundColor: getAttackColor(item.type)
                            }}
                        />

                        <span className="legend-text">
                            {item.type} ({item.count}) — {item.percentage}%
                        </span>

                    </div>

                ))}

            </div>

        </div>
    );
};

export default AttackTypesChart;