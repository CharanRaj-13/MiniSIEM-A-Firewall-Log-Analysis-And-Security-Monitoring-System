import { useEffect, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer
} from "recharts";
import axios from "axios";

const TopAttackersChart = ({ token }) => {

    const [data, setData] = useState([]);

    const fetchAttackers = async () => {
        try {

            const res = await axios.get(
                "http://localhost:5000/api/dashboard/top-attackers",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setData(res.data);

        } catch (err) {
            console.error("Top attackers error:", err);
        }
    };

    useEffect(() => {

        fetchAttackers();

        const interval = setInterval(fetchAttackers, 5000);

        return () => clearInterval(interval);

    }, []);

    return (
        <div style={{ height: "250px" }}>

            <h4 style={{ marginBottom: "10px" }}>Top Attacker IPs</h4>

            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    layout="vertical"
                    barCategoryGap={"25%"}
                    margin={{ top: 10, right: 40, left: -70, bottom: 10 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                    <XAxis
                        type="number"
                        tick={{ fill: "#cbd5e1", fontSize: 11 }}
                    />

                    <YAxis
                        type="category"
                        dataKey="ip"
                        tick={{ fill: "#cbd5e1", fontSize: 11 }}
                        width={140}
                    />

                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#0f172a",
                            border: "1px solid #334155",
                            borderRadius: "6px"
                        }}
                        labelStyle={{ color: "#38bdf8" }}
                        formatter={(value) => [`${value} events`, "Attack Count"]}
                    />

                    <Bar
                        dataKey="count"
                        fill="#ef4444"
                        radius={[0, 4, 4, 0]}
                        barSize={18}
                    />

                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default TopAttackersChart;