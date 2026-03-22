// import { useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import "../../styles/auth.css"; // adjust if needed

// function Signup() {

//     const [username, setUsername] = useState("");
//     const [password, setPassword] = useState("");
//     const [confirmPassword, setConfirmPassword] = useState("");

//     const [error, setError] = useState("");
//     const [message, setMessage] = useState("");
//     const [loading, setLoading] = useState(false);

//     const navigate = useNavigate();

//     const handleSignup = async (e) => {
//         e.preventDefault();

//         setError("");
//         setMessage("");

//         // 🔐 Password match validation
//         if (password !== confirmPassword) {
//             return setError("Passwords do not match");
//         }

//         setLoading(true);

//         try {
//             await axios.post("http://localhost:5000/signup", {
//                 username,
//                 password
//             });

//             setMessage("Account created successfully 🎉");

//             // Redirect after short delay
//             setTimeout(() => {
//                 navigate("/login");
//             }, 1500);

//         } catch (err) {
//             setError(err.response?.data?.message || "Signup failed");
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="auth-container">

//             <div className="auth-card">

//                 <h2>Create Account</h2>

//                 <p className="auth-subtitle">
//                     Register to access MiniSIEM 🔐
//                 </p>

//                 {error && <p className="error">{error}</p>}
//                 {message && <p className="info">{message}</p>}

//                 <form onSubmit={handleSignup}>

//                     <input
//                         type="text"
//                         placeholder="Username"
//                         value={username}
//                         onChange={(e) => setUsername(e.target.value)}
//                         required
//                     />

//                     <input
//                         type="password"
//                         placeholder="Password"
//                         value={password}
//                         onChange={(e) => setPassword(e.target.value)}
//                         required
//                     />

//                     <input
//                         type="password"
//                         placeholder="Confirm Password"
//                         value={confirmPassword}
//                         onChange={(e) => setConfirmPassword(e.target.value)}
//                         required
//                     />

//                     <button type="submit" disabled={loading}>
//                         {loading ? "Creating..." : "Sign Up"}
//                     </button>

//                 </form>

//                 <p className="auth-switch">
//                     Already have an account?{" "}
//                     <span onClick={() => navigate("/login")}>
//                         Login
//                     </span>
//                 </p>

//             </div>
//         </div>
//     );
// }

// export default Signup;

import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../../styles/auth.css";

function Signup() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (password !== confirmPassword) {
            return setError("Passwords do not match");
        }

        setLoading(true);

        try {
            await axios.post("http://localhost:5000/signup", {
                username,
                password
            });

            setMessage("Account created successfully 🎉");

            setTimeout(() => navigate("/login"), 1500);

        } catch (err) {
            setError("Signup failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            {/* ⚡ Data Lines (background) */}
            <div className="data-lines"></div>

            {/* 🧊 Signup Card */}
            <motion.div
                className="auth-card"
                initial={{ opacity: 0, y: 60, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6 }}
            >

                <motion.h2
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    Create Account
                </motion.h2>

                <p className="auth-subtitle">
                    Join MiniSIEM
                </p>

                {error && <p className="error">{error}</p>}
                {message && <p className="info">{message}</p>}

                <form onSubmit={handleSignup}>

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

                    <motion.input
                        type="password"
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        whileFocus={{ scale: 1.03 }}
                        required
                    />

                    <motion.button
                        type="submit"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={loading}
                    >
                        {loading ? "Creating..." : "Sign Up"}
                    </motion.button>

                </form>

                <motion.p
                    className="auth-switch"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    Already have an account?{" "}
                    <span onClick={() => navigate("/login")}>
                        Login
                    </span>
                </motion.p>

            </motion.div>
        </div>
    );
}

export default Signup;