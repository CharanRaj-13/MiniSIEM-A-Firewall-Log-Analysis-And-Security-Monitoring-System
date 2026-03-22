import { useEffect, useState, useRef } from "react";
import axios from "axios";

const LiveEventFeed = ({ token }) => {

    const [events, setEvents] = useState([]);
    const containerRef = useRef(null);

    const fetchEvents = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/dashboard/live-events",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            // ensure array safety
            setEvents(Array.isArray(res.data) ? res.data : []);
            setEvents(res.data.slice(0, 50));

        } catch (err) {
            console.error("Live events error:", err);
        }

    };

    useEffect(() => {

        fetchEvents();

        const interval = setInterval(fetchEvents, 3000);

        return () => clearInterval(interval);

    }, []);

    // auto scroll to newest event
    useEffect(() => {
        if (containerRef.current) {
            containerRef.current.scrollTop = 0;
        }
    }, [events]);

    const formatTime = (timestamp) => {

        const date = new Date(timestamp + "Z");

        return date.toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });

    };

    const getSeverityColor = (severity) => {

        if (severity === "HIGH") return "#ef4444";
        if (severity === "MEDIUM") return "#f59e0b";
        return "#22c55e";

    };

    return (

        <div
            ref={containerRef}
            style={{
                background: "#020617",
                color: "#22c55e",
                fontFamily: "monospace",
                fontSize: "14px",
                padding: "12px",
                maxHeight: "350px",
                overflowY: "auto",
                borderRadius: "8px"
            }}
        >

            {events.length === 0 && (
                <div style={{ color: "#64748b" }}>
                    Waiting for firewall events...
                </div>
            )}

            {events.map((event, index) => (

                <div key={index} style={{ marginBottom: "6px" }}>

                    <span style={{ color: "#94a3b8" }}>
                        [{formatTime(event.timestamp)}]
                    </span>

                    {"  "}

                    <span style={{ color: "#f87171" }}>
                        {event.attack_type}
                    </span>

                    {"    "}

                    <span style={{ color: "#e2e8f0" }}>
                        {event.src_ip}
                    </span>

                    {"  →  "}

                    <span style={{ color: "#22c55e" }}>
                        {event.dst_port}/{event.protocol}
                    </span>

                    {"  "}

                    <span style={{ color: getSeverityColor(event.severity) }}>
                        {event.severity}
                    </span>

                </div>

            ))}

        </div>

    );

};

export default LiveEventFeed;