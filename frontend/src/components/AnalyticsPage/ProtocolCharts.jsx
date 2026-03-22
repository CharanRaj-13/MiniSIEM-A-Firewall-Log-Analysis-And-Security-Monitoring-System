import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    PieChart,
    Pie,
    Tooltip,
    Cell,
    ResponsiveContainer
} from "recharts";

const PROTOCOL_COLORS = {
    TCP: "#3b82f6",
    UDP: "#22c55e",
    ICMP: "#f59e0b",
    OTHER: "#ef4444"
};

const ProtocolChart = () => {

    const [protocols, setProtocols] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchProtocols();
        const interval = setInterval(fetchProtocols, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchProtocols = async () => {

        const res = await axios.get(
            "http://localhost:5000/api/analytics/protocols",
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        const total = res.data.reduce((sum, item) => sum + item.count, 0);

        const formatted = res.data.map(item => ({
            ...item,
            percentage: ((item.count / total) * 100).toFixed(1)
        }));

        setProtocols(formatted);
    };

    return (

        <div>

            <h3 style={{ marginBottom: "12px", textAlign: "center", width: "100%" }}>Protocol Distribution</h3>

            <ResponsiveContainer width="100%" height={230}>

                <PieChart>

                    <Pie
                        data={protocols}
                        dataKey="count"
                        nameKey="protocol"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={3}
                    >

                        {protocols.map((entry, index) => (
                            <Cell
                                key={index}
                                fill={PROTOCOL_COLORS[entry.protocol] || PROTOCOL_COLORS.OTHER}
                            />
                        ))}

                    </Pie>

                    <Tooltip
                        formatter={(value, name, props) =>
                            [`${value} (${props.payload.percentage}%)`, "Events"]
                        }
                    />

                </PieChart>

            </ResponsiveContainer>


            {/* Legend */}

            <div className="protocol-legend">

                {protocols.map((item, index) => (

                    <div key={index} className="legend-item">

                        <span
                            className="legend-color"
                            style={{
                                backgroundColor:
                                    PROTOCOL_COLORS[item.protocol] || PROTOCOL_COLORS.OTHER
                            }}
                        />

                        <span className="legend-text">
                            {item.protocol} ({item.count}) — {item.percentage}%
                        </span>

                    </div>

                ))}

            </div>

        </div>
    );

};

export default ProtocolChart;