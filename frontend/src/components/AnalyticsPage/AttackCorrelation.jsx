import React, { useEffect, useState } from "react";
import axios from "axios";

const AttackCorrelation = () => {

    const [data, setData] = useState([]);

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchCorrelation();
        const interval = setInterval(fetchCorrelation, 5000);

        return () => clearInterval(interval);
    }, []);

    const fetchCorrelation = async () => {

        const res = await axios.get(
            "http://localhost:5000/api/analytics/correlation",
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        setData(res.data);
    };

    return (

        <div>

            <h3>Attack Correlation</h3>
            <div className="correlation-scroll">
                <table className="analytics-table">

                    <thead>
                        <tr>
                            <th>Attack Type</th>
                            <th>Port</th>
                            <th>Occurrences</th>
                        </tr>
                    </thead>

                    <tbody>

                        {data.map((item, index) => (
                            <tr key={index}>

                                <td>{item.attack_type}</td>

                                <td>{item.port}</td>

                                <td className="count-cell">
                                    {item.count}
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>
            </div>
        </div>
    );
};

export default AttackCorrelation;