import { io } from "socket.io-client";
import { toast } from "react-toastify";

let socket;
let alertCount = 0;
let toastId = null;
let resetTimer = null;

export const initAlertListener = () => {

    if (!socket) {
        socket = io("http://127.0.0.1:5000", {
            transports: ["websocket"]
        });
    }

    socket = io("http://127.0.0.1:5000", {
        transports: ["websocket"]
    });
    socket.on("new_alert", (alert) => {

        // 👉 Only count HIGH severity (important)
        if (alert.severity !== "HIGH") return;

        alertCount++;

        // ⏳ Reset counter after inactivity (smart behavior)
        if (resetTimer) clearTimeout(resetTimer);

        resetTimer = setTimeout(() => {
            alertCount = 0;
            toastId = null;
        }, 5000); // resets if no alerts for 5 sec

        const message = `🚨 ${alertCount} High Severity Alert${alertCount > 1 ? "s" : ""}`;

        // 🔁 Update existing toast instead of creating new ones
        if (toastId && toast.isActive(toastId)) {
            toast.update(toastId, {
                render: message
            });
        } else {
            toastId = toast(message, {
                position: "top-right",
                autoClose: 4000,
                theme: "dark",

                style: {
                    background: "#0f172a",
                    borderLeft: "6px solid #ef4444",
                    borderRadius: "10px",
                    fontWeight: "bold"
                },

                // 🎯 Click → go to events page
                onClick: () => window.location.href = "/events"
            });
        }

        // 🔊 Sound only once per burst (optional)
        if (alertCount === 1) {
            const audio = new Audio("/alert2.mp3");
            audio.play().catch(() => { });
        }

        // 🌐 Browser notification
        if (Notification.permission === "granted") {
            new Notification("🚨 Security Alert", {
                body: `${alertCount} high severity alerts detected`
            });
        }
    });
};