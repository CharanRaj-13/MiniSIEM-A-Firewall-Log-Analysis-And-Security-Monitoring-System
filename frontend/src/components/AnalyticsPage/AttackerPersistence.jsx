import React, { useEffect, useState } from "react";
import axios from "axios";

const AttackerPersistence = () => {

    const [data, setData] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchPersistence();
        const interval = setInterval(fetchPersistence, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchPersistence = async () => {

        const res = await axios.get(
            "http://localhost:5000/api/analytics/persistence",
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        setData(res.data);
    };

    const getColor = (value) => {

        if (value >= 80) return "#ef4444";
        if (value >= 60) return "#f97316";
        if (value >= 40) return "#eab308";

        return "#22c55e";
    };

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

    return (

        <div>

            <h3>Attacker Persistence</h3>

            <table className="analytics-table">

                <thead>
                    <tr>
                        <th>IP Address</th>
                        <th>Persistence</th>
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
                                    color: getColor(item.persistence),
                                    fontWeight: "bold"
                                }}
                            >
                                {item.persistence}%
                            </td>

                        </tr>
                    ))}

                </tbody>

            </table>

        </div>

    );

};

export default AttackerPersistence;