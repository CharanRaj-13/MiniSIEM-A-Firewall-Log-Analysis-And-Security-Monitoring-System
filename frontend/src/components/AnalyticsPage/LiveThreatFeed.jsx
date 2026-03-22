import React, { useEffect, useState } from "react";
import axios from "axios";

const LiveThreatFeed = () => {

    const [events, setEvents] = useState([]);

    const token = localStorage.getItem("token");

    const fetchEvents = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/analytics/live-events",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setEvents(res.data);

        } catch (err) {
            console.error("Error fetching live events:", err);
        }

    };

    useEffect(() => {

        fetchEvents();

        const interval = setInterval(fetchEvents, 5000);

        return () => clearInterval(interval);

    }, []);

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

            <h3>Live Threat Feed</h3>

            {/* Header Row */}

            <div className="event-header">

                <span>Time</span>
                <span>Source IP</span>
                <span>Port</span>
                <span>Attack Type</span>
                <span>Action</span>

            </div>

            {/* Events */}

            <div className="live-feed">

                {events.map((e, i) => (

                    <div key={i} className="event-row">

                        <div className="event-time">
                            {new Date(e.time).toLocaleTimeString()}
                        </div>

                        <div className="event-ip">
                            {formatIP(e.ip)}
                        </div>

                        <div className="event-port">
                            Port {e.port}
                        </div>

                        <div className="event-attack">
                            {e.attack}
                        </div>

                        <div
                            className={`event-action ${e.action === "BLOCK" ? "block" : "allow"
                                }`}
                        >
                            {e.action}
                        </div>

                    </div>

                ))}

            </div>

        </div>

    );

};

export default LiveThreatFeed;