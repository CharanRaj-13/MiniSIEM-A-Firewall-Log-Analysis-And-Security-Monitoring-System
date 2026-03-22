import React, { useEffect, useState } from "react";
import axios from "axios";

const IPIntelligence = () => {

    const [ips, setIps] = useState([]);
    const [details, setDetails] = useState(null);

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchIPList();
        const interval = setInterval(fetchIPList, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchIPList = async () => {

        const res = await axios.get(
            "http://localhost:5000/api/analytics/intelligence-list",
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        setIps(res.data);
    };

    const loadDetails = async (ip) => {

        const res = await axios.get(
            `http://localhost:5000/api/analytics/intelligence?ip=${ip}`,
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        setDetails(res.data);
    };

    const closeDetails = () => {
        setDetails(null);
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

            <h3>IP Intelligence</h3>

            {/* Show IP List */}

            {!details && (

                <div className="ip-list">

                    {ips.map((item, index) => (
                        <div
                            key={index}
                            className="ip-row"
                            onClick={() => loadDetails(item.ip)}
                        >

                            <span>{formatIP(item.ip)}</span>
                            <span>{item.attacks}</span>

                        </div>
                    ))}

                </div>

            )}

            {/* Show Intelligence Card */}

            {details && (

                <div className="intel-card">

                    <button className="intel-close" onClick={closeDetails}>✕</button>

                    <div className="intel-section">

                        <h4>IP Information</h4>

                        <p><b>IP Address:</b> {formatIP(details.ip)}</p>

                    </div>

                    <div className="intel-section">

                        <h4>Attack Statistics</h4>

                        <p><b>Total Attacks:</b> {details.attacks}</p>

                        <p><b>Unique Ports Targeted:</b> {details.ports}</p>

                        <p><b>Attack Types Detected:</b> {details.attack_types}</p>

                    </div>

                    <div className="intel-section">

                        <h4>Attack Behaviour</h4>

                        <p><b>Most Targeted Port:</b> {details.top_port}</p>

                        <p><b>Most Common Attack:</b> {details.top_attack}</p>

                        <p><b>First Seen:</b> {details.first_seen}</p>

                        <p><b>Last Seen:</b> {details.last_seen}</p>

                    </div>

                </div>

            )}

        </div>

    );
};

export default IPIntelligence;