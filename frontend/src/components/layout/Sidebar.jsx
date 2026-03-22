import { NavLink } from "react-router-dom";
import { FaHome, FaHeartbeat, FaDatabase, FaChartBar, FaCog } from "react-icons/fa";

const Sidebar = ({ collapsed }) => {

    const menuItems = [
        { name: "Dashboard", icon: <FaHome />, path: "/" },
        { name: "System Health", icon: <FaHeartbeat />, path: "/health" },
        { name: "Events", icon: <FaDatabase />, path: "/events" },
        { name: "Analytics", icon: <FaChartBar />, path: "/analytics" },
        { name: "Settings", icon: <FaCog />, path: "/settings" }
    ];

    return (

        <div className="sidebar">

            <h2>{collapsed ? "SOC" : "Firewall SOC"}</h2>

            <ul>

                {menuItems.map((item, index) => (

                    <li key={index}>

                        <NavLink
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? "sidebar-link active" : "sidebar-link"
                            }
                        >

                            {item.icon}

                            {!collapsed && <span>{item.name}</span>}

                        </NavLink>

                    </li>

                ))}

            </ul>

        </div>

    );
};

export default Sidebar;