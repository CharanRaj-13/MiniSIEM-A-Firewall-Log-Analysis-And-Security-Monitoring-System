import React, { useEffect, useState } from "react";
import axios from "axios";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const AttackHeatmap = () => {

    const [data, setData] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchHeatmap();
        const interval = setInterval(fetchHeatmap, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchHeatmap = async () => {

        const res = await axios.get(
            "http://localhost:5000/api/analytics/heatmap",
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        setData(res.data);
    };

    const getIntensity = (count) => {

        if (count > 200) return "#ef4444";
        if (count > 100) return "#f97316";
        if (count > 50) return "#eab308";
        if (count > 10) return "#22c55e";

        return "#1f2937";
    };

    return (

        <div>

            <h3 style={{ marginBottom: "10px", textAlign: "center", width: "100%" }}>Attack Heatmap</h3>

            <div className="heatmap-grid">

                {days.map((day, dayIndex) => (
                    <div key={dayIndex} className="heatmap-row">

                        <span className="heatmap-day">{day}</span>

                        {Array.from({ length: 24 }).map((_, hour) => {

                            const cell = data.find(
                                d => d.day === dayIndex && d.hour === hour
                            );

                            const count = cell ? cell.count : 0;

                            return (
                                <div
                                    key={hour}
                                    className="heatmap-cell"
                                    style={{ background: getIntensity(count) }}
                                    title={`${day} ${hour}:00 - ${count} attacks`}
                                />
                            );

                        })}

                    </div>
                ))}

            </div>

        </div>

    );
};

export default AttackHeatmap;