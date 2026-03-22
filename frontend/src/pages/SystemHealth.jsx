import { useEffect, useState } from "react";
import axios from "axios";

const SystemHealth = () => {

    const [health, setHealth] = useState({
        collector: "Checking...",
        database: "Checking...",
        last_event: null,
        events_last_5: 0,
        total_events: 0
    });

    const fetchHealth = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/system/health"
            );

            setHealth(res.data);

        } catch (err) {

            console.error("System health error:", err);

            setHealth({
                collector: "Offline",
                database: "Disconnected",
                last_event: null,
                events_last_5: 0,
                total_events: 0
            });

        }

    };

    useEffect(() => {

        fetchHealth();

        const interval = setInterval(fetchHealth, 5000);

        return () => clearInterval(interval);

    }, []);

    const getStatusClass = (status) => {

        if (status === "Online" || status === "Connected")
            return "status-green";

        if (status === "Inactive")
            return "status-yellow";

        return "status-red";

    };

    const formatTime = (timestamp) => {

        if (!timestamp) return "No events";

        return new Date(timestamp + "Z").toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });

    };

    return (

        <div className="main">

            <div className="content-container">

                <div className="health-container">

                    <div className="health-section">

                        <h3>System Status</h3>

                        <div className="health-row">
                            <span>Log Collector</span>
                            <span className={getStatusClass(health.collector)}>
                                {health.collector}
                            </span>
                        </div>

                        <div className="health-row">
                            <span>Database</span>
                            <span className={getStatusClass(health.database)}>
                                {health.database}
                            </span>
                        </div>

                        <div className="health-row">
                            <span>Last Event Received</span>
                            <span>{formatTime(health.last_event)}</span>
                        </div>

                    </div>


                    <div className="health-section">

                        <h3>Security Metrics</h3>

                        <div className="health-row">
                            <span>Events / Minute</span>
                            <span>{health.events_per_min}</span>
                        </div>

                        <div className="health-row">
                            <span>Events (Last 5 min)</span>
                            <span>{health.events_last_5}</span>
                        </div>

                        <div className="health-row">
                            <span>Active Attackers</span>
                            <span>{health.active_attackers}</span>
                        </div>

                        <div className="health-row">
                            <span>Current Threat Level</span>
                            <span className="status-red">
                                {health.threat_level}
                            </span>
                        </div>

                        <div className="health-row">
                            <span>Total Events Processed</span>
                            <span>{health.total_events}</span>
                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default SystemHealth;