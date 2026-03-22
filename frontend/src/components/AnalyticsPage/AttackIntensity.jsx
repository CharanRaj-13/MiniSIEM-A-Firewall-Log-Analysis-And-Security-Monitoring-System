import React, { useEffect, useState } from "react";
import axios from "axios";

const AttackIntensity = () => {

    const [data, setData] = useState([]);

    const token = localStorage.getItem("token");

    const fetchIntensity = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/analytics/intensity",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setData(res.data);

        } catch (err) {
            console.error("Error fetching attack intensity:", err);
        }

    };

    useEffect(() => {
        fetchIntensity();
    }, []);


    const maxIntensity = Math.max(...data.map(d => d.intensity), 1);


    const formatIP = (ip) => {

        if (!ip.includes(":")) return ip;

        const parts = ip.split(":");

        return parts
            .map(p => p.replace(/^0+/, "") || "0")
            .join(":")
            .replace(/(:0)+:/, "::");

    };


    return (

        <div>

            <h3>Attack Intensity</h3>

            <div
                className="custom-scrollbar"
                style={{
                    marginTop: "15px",
                    maxHeight: "220px",
                    overflowY: "auto",
                    paddingRight: "6px"
                }}
            >

                {data.map((item, index) => {

                    const width = (item.intensity / maxIntensity) * 100;

                    return (

                        <div key={index} style={{ marginBottom: "18px" }}>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    marginBottom: "6px",
                                    fontSize: "14px"
                                }}
                            >

                                <span>
                                    <b>#{index + 1}</b> {formatIP(item.attacker)}
                                </span>

                                <span style={{ color: "#60a5fa" }}>
                                    {item.intensity} atk/s
                                </span>

                            </div>

                            <div
                                style={{
                                    height: "10px",
                                    background: "#1e293b",
                                    borderRadius: "8px",
                                    overflow: "hidden"
                                }}
                            >

                                <div
                                    style={{
                                        width: `${width}%`,
                                        height: "100%",
                                        background: "linear-gradient(90deg,#3b82f6,#60a5fa)",
                                        borderRadius: "8px",
                                        boxShadow: "0 0 8px rgba(59,130,246,0.6)"
                                    }}
                                />

                            </div>

                        </div>

                    );

                })}

            </div>

        </div>

    );

};

export default AttackIntensity;