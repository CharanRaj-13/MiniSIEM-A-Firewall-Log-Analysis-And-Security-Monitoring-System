import React, { useEffect, useState } from "react";
import axios from "axios";

const IPReputation = () => {

    const [data, setData] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchReputation();
        const interval = setInterval(fetchReputation, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchReputation = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/analytics/reputation",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setData(res.data);

        } catch (err) {
            console.error("Error fetching IP reputation:", err);
        }

    };

    /* Format IPv6 addresses */

    const formatIP = (ip) => {

        if (!ip.includes(":")) return ip;

        const parts = ip.split(":");

        if (parts.length === 8) {
            return parts
                .map(p => p.replace(/^0+/, "") || "0")
                .join(":")
                .replace(/(:0)+:/, "::");
        }

        return ip;
    };

    /* Score color */

    const getColor = (score) => {

        if (score >= 80) return "#ef4444";   // Critical
        if (score >= 60) return "#f97316";   // High
        if (score >= 40) return "#eab308";   // Medium
        return "#22c55e";                    // Low

    };

    return (

        <div>

            <h3>Suspicious IP Reputation</h3>

            <table className="analytics-table">

                <thead>

                    <tr>
                        <th>IP Address</th>
                        <th>Score</th>
                    </tr>

                </thead>

                <tbody>

                    {data.map((item, index) => (

                        <tr key={index}>

                            <td className="ip-cell">
                                {formatIP(item.ip)}
                            </td>

                            <td
                                className="count-cell"
                                style={{
                                    color: getColor(item.score),
                                    fontWeight: "bold"
                                }}
                            >
                                {item.score}
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>

    );

};

export default IPReputation;