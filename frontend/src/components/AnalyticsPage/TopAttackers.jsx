import React, { useEffect, useState } from "react";
import axios from "axios";

const TopAttackers = () => {
    const [attackers, setAttackers] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchAttackers();
        const interval = setInterval(fetchAttackers, 5000);

        return () => clearInterval(interval);
    }, []);


    const fetchAttackers = async () => {
        try {
            const res = await axios.get(
                "http://localhost:5000/api/analytics/top-attackers",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setAttackers(res.data);
        } catch (err) {
            console.error("Error fetching attackers", err);
        }
    };

    return (
        <div>
            <h3>Top Attackers</h3>

            <table className="analytics-table">
                <thead>
                    <tr>
                        <th>IP Address</th>
                        <th>Attempts</th>
                    </tr>
                </thead>

                <tbody>
                    {attackers.map((attacker, index) => (
                        <tr key={index}>
                            <td className="ip-cell">{attacker.ip}</td>
                            <td className="count-cell">{attacker.count}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TopAttackers;