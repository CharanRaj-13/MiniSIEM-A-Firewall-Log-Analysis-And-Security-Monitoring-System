import React, { useEffect, useState } from "react";
import axios from "axios";

const AttackVelocity = () => {

    const [velocity, setVelocity] = useState(0);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchVelocity();
        const interval = setInterval(fetchVelocity, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchVelocity = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/analytics/velocity",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setVelocity(res.data.velocity);

        } catch (err) {
            console.error(err);
        }

    };

    return (

        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%"
            }}
        >

            <h3>Attack Velocity</h3>

            <div
                style={{
                    fontSize: "48px",
                    fontWeight: "bold",
                    color: "#3b82f6"
                }}
            >
                {velocity}
            </div>

            <p
                style={{
                    marginTop: "8px",
                    fontSize: "18px",
                    color: "#9ca3af"
                }}
            >
                incommings in the last hour
            </p>

        </div>

    );

};

export default AttackVelocity;