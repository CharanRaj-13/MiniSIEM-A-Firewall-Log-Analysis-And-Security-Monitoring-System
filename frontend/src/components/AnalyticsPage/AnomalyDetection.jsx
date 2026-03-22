import React, { useEffect, useState } from "react";
import axios from "axios";

const AnomalyDetection = () => {

    const [data, setData] = useState(null);

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchAnomaly();
        const interval = setInterval(fetchAnomaly, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchAnomaly = async () => {

        const res = await axios.get(
            "http://localhost:5000/api/analytics/anomaly",
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        setData(res.data);
    };

    if (!data) return null;

    return (

        <div>

            <h3>Security Monitoring</h3>

            <div className="anomaly-wrapper">

                <h3 className="anomaly-title">Anomaly Detection</h3>

                <div className="anomaly-metrics">

                    <div className="anomaly-metric">
                        <span className="metric-label">Average Incomming / Hour</span>
                        <span className="metric-value">{Math.round(data.average)}</span>
                    </div>

                    <div className="anomaly-metric">
                        <span className="metric-label">Current Incomming / Hour</span>
                        <span className="metric-value">{data.current}</span>
                    </div>

                </div>

                <div className={`anomaly-status ${data.anomaly ? "alert" : "normal"}`}>

                    {data.anomaly ? "⚠ Attack Spike Detected" : "✓ Normal Traffic"}

                </div>

                <div className="anomaly-bar">

                    <div
                        className="anomaly-progress"
                        style={{
                            width: `${Math.min((data.current / (data.average * 2)) * 100, 100)}%`
                        }}
                    />

                </div>

            </div>

        </div>

    );
};

export default AnomalyDetection;