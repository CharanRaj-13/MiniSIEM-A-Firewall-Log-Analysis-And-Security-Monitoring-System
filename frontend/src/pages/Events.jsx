import React, { useEffect, useState } from "react";
import axios from "axios";

const Events = ({ token }) => {

    const [events, setEvents] = useState([]);
    const [filteredEvents, setFilteredEvents] = useState([]);
    const [expandedEvent, setExpandedEvent] = useState(null);

    const [search, setSearch] = useState("");
    const [severityFilter, setSeverityFilter] = useState("ALL");
    const [attackFilter, setAttackFilter] = useState("ALL");
    const [protocolFilter, setProtocolFilter] = useState("ALL");

    const [currentPage, setCurrentPage] = useState(1);
    const eventsPerPage = 25;

    const [replayEvents, setReplayEvents] = useState([]);
    const [isReplaying, setIsReplaying] = useState(false);
    const [replaySpeed, setReplaySpeed] = useState(1000);

    const fetchEvents = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/events",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setEvents(res.data);

        } catch (err) {

            console.error("Events fetch error:", err);

        }

    };

    useEffect(() => {

        fetchEvents();

        const interval = setInterval(fetchEvents, 5000);

        return () => clearInterval(interval);

    }, []);


    useEffect(() => {

        let data = [...events];

        if (search) {

            data = data.filter(e =>
                e.src_ip.toLowerCase().includes(search.toLowerCase()) ||
                e.attack_type.toLowerCase().includes(search.toLowerCase())
            );

        }

        if (severityFilter !== "ALL") {
            data = data.filter(e => e.severity === severityFilter);
        }

        if (attackFilter !== "ALL") {
            data = data.filter(e => e.attack_type === attackFilter);
        }

        if (protocolFilter !== "ALL") {
            data = data.filter(e => e.protocol === protocolFilter);
        }

        setFilteredEvents(data);

    }, [events, search, severityFilter, attackFilter, protocolFilter]);


    const startReplay = () => {

        if (!filteredEvents.length) return;

        setReplayEvents([]);
        setIsReplaying(true);

        let index = 0;

        const replayInterval = setInterval(() => {

            setReplayEvents(prev => [...prev, filteredEvents[index]]);

            index++;

            if (index >= filteredEvents.length) {

                clearInterval(replayInterval);
                setIsReplaying(false);

            }

        }, replaySpeed);

    };

    const pauseReplay = () => {

        setIsReplaying(false);

    };

    const displayedEvents = isReplaying ? replayEvents : filteredEvents;


    const indexOfLastEvent = currentPage * eventsPerPage;
    const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;

    const currentEvents = displayedEvents.slice(
        indexOfFirstEvent,
        indexOfLastEvent
    );

    const totalPages = Math.ceil(displayedEvents.length / eventsPerPage);


    const exportCSV = () => {

        const headers = [
            "time", "src_ip", "dst_ip", "src_port", "dst_port",
            "protocol", "attack_type", "severity", "action"
        ];

        const rows = displayedEvents.map(e => [
            e.timestamp,
            e.src_ip,
            e.dst_ip,
            e.src_port,
            e.dst_port,
            e.protocol,
            e.attack_type,
            e.severity,
            e.action
        ]);

        let csvContent =
            "data:text/csv;charset=utf-8," +
            [headers, ...rows].map(e => e.join(",")).join("\n");

        const link = document.createElement("a");
        link.href = encodeURI(csvContent);
        link.download = "events.csv";
        link.click();

    };


    const getSeverityClass = (severity) => {

        if (severity === "HIGH") return "sev-high";
        if (severity === "MEDIUM") return "sev-medium";
        return "sev-low";

    };


    const uniqueAttackTypes = [...new Set(events.map(e => e.attack_type))];
    const uniqueProtocols = [...new Set(events.map(e => e.protocol))];


    const last5MinEvents = events.filter(e => {
        const t = new Date(e.timestamp);
        return (Date.now() - t.getTime()) < 300000;
    }).length;

    const uniqueAttackers = new Set(events.map(e => e.src_ip)).size;


    return (

        <div className="main">

            <div className="content-container">

                <div className="card">

                    <h2>Events</h2>

                    <div style={{ marginTop: "10px" }}>

                        Events (Last 5 min): {last5MinEvents} |
                        Unique Attackers: {uniqueAttackers}

                    </div>

                </div>


                <div className="card">

                    <h3>Attack Replay</h3>

                    <div style={{ display: "flex", gap: "10px" }}>

                        <button onClick={startReplay}>Start Replay</button>
                        <button onClick={pauseReplay}>Pause</button>

                        <select
                            value={replaySpeed}
                            onChange={(e) => setReplaySpeed(Number(e.target.value))}
                        >

                            <option value={1000}>x1 Speed</option>
                            <option value={400}>x5 Speed</option>
                            <option value={150}>x10 Speed</option>

                        </select>

                    </div>

                </div>


                <div className="card">

                    <div style={{
                        display: "flex",
                        gap: "10px",
                        flexWrap: "wrap",
                        marginBottom: "15px"
                    }}>

                        <input
                            placeholder="Search IP or attack"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />


                        <select
                            value={severityFilter}
                            onChange={(e) => setSeverityFilter(e.target.value)}
                        >

                            <option value="ALL">All Severity</option>
                            <option value="HIGH">HIGH</option>
                            <option value="MEDIUM">MEDIUM</option>
                            <option value="LOW">LOW</option>

                        </select>


                        <select
                            value={attackFilter}
                            onChange={(e) => setAttackFilter(e.target.value)}
                        >

                            <option value="ALL">All Attacks</option>

                            {uniqueAttackTypes.map(type => (
                                <option key={type}>{type}</option>
                            ))}

                        </select>


                        <select
                            value={protocolFilter}
                            onChange={(e) => setProtocolFilter(e.target.value)}
                        >

                            <option value="ALL">All Protocols</option>

                            {uniqueProtocols.map(p => (
                                <option key={p}>{p}</option>
                            ))}

                        </select>


                        <button onClick={exportCSV}>
                            Export CSV
                        </button>

                    </div>


                    <div style={{ overflowX: "auto" }}>

                        <table className="events-table">

                            <thead>

                                <tr>

                                    <th>Time</th>
                                    <th>Source IP</th>
                                    <th>Destination IP</th>
                                    <th>Src Port</th>
                                    <th>Dst Port</th>
                                    <th>Protocol</th>
                                    <th>Attack Type</th>
                                    <th>Severity</th>
                                    <th>Action</th>

                                </tr>

                            </thead>

                            <tbody>

                                {currentEvents.map((event, index) => {

                                    const severityClass = getSeverityClass(event.severity);

                                    return (

                                        <React.Fragment key={event.id}>

                                            <tr
                                                key={index}
                                                onClick={() => setExpandedEvent(
                                                    expandedEvent === event.id ? null : event.id
                                                )}
                                            >

                                                <td>{event.timestamp}</td>

                                                <td
                                                    style={{ cursor: "pointer", color: "#60a5fa" }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSearch(event.src_ip);
                                                        setCurrentPage(1);
                                                    }}
                                                >

                                                    {event.src_ip}

                                                </td>

                                                <td>{event.dst_ip}</td>
                                                <td>{event.src_port}</td>
                                                <td>{event.dst_port}</td>
                                                <td>{event.protocol}</td>
                                                <td>{event.attack_type}</td>
                                                <td className={severityClass}>{event.severity}</td>
                                                <td>{event.action}</td>

                                            </tr>


                                            {expandedEvent === event.id && (

                                                <tr>

                                                    <td colSpan="9">

                                                        <div style={{ padding: "10px" }}>

                                                            Session ID: {event.session_id}<br />
                                                            Interface: {event.interface}<br />
                                                            Category: {event.category}

                                                        </div>

                                                    </td>

                                                </tr>

                                            )}

                                        </React.Fragment>

                                    );

                                })}

                            </tbody>

                        </table>

                    </div>


                    <div style={{
                        marginTop: "20px",
                        display: "flex",
                        gap: "10px"
                    }}>

                        {Array.from({ length: totalPages }, (_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentPage(i + 1)}
                            >
                                {i + 1}
                            </button>
                        ))}

                    </div>

                </div>

            </div>

        </div>

    );

};

export default Events;