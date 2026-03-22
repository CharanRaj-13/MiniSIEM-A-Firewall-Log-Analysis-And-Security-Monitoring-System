import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../../styles/auth.css";

function Login({ setToken }) {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await axios.post("http://localhost:5000/login", {
                username,
                password
            });

            const token = res.data.token;
            sessionStorage.setItem("token", token);
            setToken(token);

            navigate("/");
        } catch (err) {
            setError("Invalid credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            {/* ⚡ Data Lines */}
            <div className="data-lines"></div>

            {/* 🔐 Login Card */}
            <motion.div
                className="auth-card"
                initial={{ opacity: 0, y: 60, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6 }}
            >

                <h2>MiniSIEM Access</h2>
                <p className="auth-subtitle">Secure Authentication Gateway</p>

                {error && <p className="error">{error}</p>}

                <form onSubmit={handleLogin}>

                    <motion.input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        whileFocus={{ scale: 1.03 }}
                        required
                    />

                    <motion.input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        whileFocus={{ scale: 1.03 }}
                        required
                    />

                    <motion.button
                        type="submit"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={loading}
                    >
                        {loading ? "Authenticating..." : "Login"}
                    </motion.button>

                </form>

                <p className="auth-switch">
                    Don’t have an account?{" "}
                    <span onClick={() => navigate("/signup")}>
                        Sign up
                    </span>
                </p>

            </motion.div>

        </div>
    );
}

export default Login;