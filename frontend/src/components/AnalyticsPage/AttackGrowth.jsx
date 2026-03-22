import React, { useEffect, useState } from "react";
import axios from "axios";

const AttackGrowth = () => {

    const [growth, setGrowth] = useState(0);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchGrowth();
        const interval = setInterval(fetchGrowth, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchGrowth = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/analytics/growth",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setGrowth(res.data.growth);
            console.log("Growth API:", res.data);

        } catch (err) {
            console.error(err);
        }

    };

    // Color logic
    const color = growth > 0 ? "#ef4444" : "#22c55e";

    return (

        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                textAlign: "center"
            }}
        >

            <h3 style={{ marginBottom: "15px", textAlign: "center", width: "100%" }}>Attack Growth</h3>

            <div
                style={{
                    fontSize: "48px",
                    fontWeight: "bold",
                    color: color
                }}
            >
                {growth > 0 ? "+" : ""}
                {growth}%
            </div>

            <p
                style={{
                    marginTop: "10px",
                    fontSize: "14px",
                    color: "#9ca3af"
                }}
            >
                Compared to previous hour
            </p>

        </div>

    );

};

export default AttackGrowth;