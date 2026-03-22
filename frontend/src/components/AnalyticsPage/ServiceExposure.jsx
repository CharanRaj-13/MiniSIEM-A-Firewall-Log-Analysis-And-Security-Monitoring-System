import React, { useEffect, useState } from "react";
import axios from "axios";

const ServiceExposure = () => {

    const [data, setData] = useState([]);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchServices();
        const interval = setInterval(fetchServices, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchServices = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/analytics/services",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setData(res.data);

        } catch (err) {
            console.error("Error fetching services:", err);
        }

    };

    /* PORT → SERVICE MAPPING */

    const serviceNames = {

        0: "Reserved",
        20: "FTP Data",
        21: "FTP Control",
        22: "SSH",
        23: "Telnet",
        25: "SMTP",
        53: "DNS",
        67: "DHCP",
        68: "DHCP",
        69: "TFTP",
        80: "HTTP",
        110: "POP3",
        119: "NNTP",
        123: "NTP",
        143: "IMAP",
        161: "SNMP",
        162: "SNMP Trap",
        179: "BGP",
        194: "IRC",
        443: "HTTPS",
        465: "SMTPS",
        514: "Syslog",
        587: "SMTP Submission",
        636: "LDAPS",
        873: "rsync",
        993: "IMAPS",
        995: "POP3S",

        1433: "Microsoft SQL Server",
        1521: "Oracle Database",
        3306: "MySQL",
        3389: "RDP",
        5432: "PostgreSQL",

        6379: "Redis",

        8080: "HTTP Alternate"
    };

    /* PORT CATEGORY */

    const getPortCategory = (port) => {

        const p = parseInt(port);

        if (p <= 1023) return "Well-known";
        if (p <= 49151) return "Registered";

        return "Dynamic";
    };

    return (

        <div>

            <h3>Service Exposure Analysis</h3>

            <table className="analytics-table">

                <thead>

                    <tr>
                        <th>Service</th>
                        <th>Port</th>
                        <th>Category</th>
                        <th>Attacks</th>
                    </tr>

                </thead>

                <tbody>

                    {data.map((item, index) => {

                        const port = parseInt(item.port);

                        const service =
                            serviceNames[port] || `Port ${port}`;

                        const category =
                            getPortCategory(port);

                        return (

                            <tr key={index}>

                                <td>{service}</td>

                                <td>{port}</td>

                                <td>{category}</td>

                                <td className="count-cell">
                                    {item.attacks}
                                </td>

                            </tr>

                        );

                    })}

                </tbody>

            </table>

        </div>

    );

};

export default ServiceExposure;