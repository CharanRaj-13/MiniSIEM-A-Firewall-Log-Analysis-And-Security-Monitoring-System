import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid
} from "recharts";

const PortsChart = () => {

    const [ports, setPorts] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchPorts();
        const interval = setInterval(fetchPorts, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchPorts = async () => {
        try {

            const res = await axios.get(
                "http://localhost:5000/api/analytics/ports",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setPorts(res.data);

        } catch (err) {
            console.error(err);
        }
    };

    return (

        <div>

            <h3 style={{ marginBottom: "12px", textAlign: "center", width: "100%" }}>Targeted Ports</h3>

            <ResponsiveContainer width="100%" height={320}>

                <BarChart
                    data={ports}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                >

                    <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />

                    <XAxis
                        type="number"
                        stroke="#9ca3af"
                    />

                    <YAxis
                        type="category"
                        dataKey="port"
                        stroke="#9ca3af"
                        width={80}
                        interval={0}
                        tick={{ fontSize: 12 }}
                    />

                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#020617",
                            border: "1px solid #334155",
                            borderRadius: "6px"
                        }}
                        formatter={(value) => [`${value} attacks`, "Attempts"]}
                        labelFormatter={(label) => `Port ${label}`}
                    />

                    <Bar
                        dataKey="count"
                        fill="#3b82f6"
                        radius={[0, 6, 6, 0]}
                        barSize={14}
                    />

                </BarChart>

            </ResponsiveContainer>

        </div>
    );
};

export default PortsChart;