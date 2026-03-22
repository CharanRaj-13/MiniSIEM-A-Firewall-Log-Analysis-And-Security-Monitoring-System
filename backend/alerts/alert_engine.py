# from database.database import get_db
# from socket_instance import socketio
# from alerts.email_service import send_email_alert
# from utils.notification_utils import create_notification


# def generate_alerts():
#     db = get_db()

#     # Fetch HIGH severity events with full context
#     events = db.execute("""
#         SELECT 
#             id,
#             src_ip,
#             dst_ip,
#             protocol,
#             dst_port,
#             attack_type,
#             severity,
#             category
#         FROM firewall_events
#         WHERE severity = 'HIGH'
#         AND id NOT IN (SELECT event_id FROM alerts)
#     """).fetchall()

#     alerts_created = 0

#     for event in events:

#         # Insert enriched alert into DB
#         db.execute("""
#             INSERT INTO alerts (
#                 event_id,
#                 src_ip,
#                 dst_ip,
#                 protocol,
#                 dst_port,
#                 attack_type,
#                 severity,
#                 category,
#                 status
#             )
#             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'OPEN')
#         """, (
#             event["id"],
#             event["src_ip"],
#             event["dst_ip"],
#             event["protocol"],
#             event["dst_port"],
#             event["attack_type"],
#             event["severity"],
#             event["category"]
#         ))

#         # Build rich alert message (SOC-style clarity)
#         message = (
#             f"{event['attack_type']} from {event['src_ip']} → {event['dst_ip']} "
#             f"(Port {event['dst_port']} / {event['protocol']})"
#         )
        
#         # STORE NOTIFICATION (NEW LINE)
#         create_notification(message, event["severity"])

#         # Payload sent to frontend
#         alert_data = {
#             "event_id": event["id"],
#             "src_ip": event["src_ip"],
#             "dst_ip": event["dst_ip"],
#             "protocol": event["protocol"],
#             "dst_port": event["dst_port"],
#             "attack_type": event["attack_type"],
#             "severity": event["severity"],
#             "category": event["category"],
#             "message": message
#         }

#         # Real-time push to frontend
#         socketio.emit("new_alert", alert_data)

#         # send_email_alert(message)

#         # Email only for HIGH severity
#         #Email only if not already sent
#         try:
#             existing_alert = db.execute("""
#                 SELECT email_sent FROM alerts WHERE event_id = ?
#             """, (event["id"],)).fetchone()

#             # if existing_alert and existing_alert["email_sent"] == 0:
#             #     send_email_alert(message)

#             #     db.execute("""
#             #         UPDATE alerts
#             #         SET email_sent = 1
#             #         WHERE event_id = ?
#             #     """, (event["id"],))

#         except Exception as e:
#             print("Email failed:", e)

#         alerts_created += 1

#     db.commit()

#     return alerts_created




#-----Included Settings-----
from database.database import get_db
from socket_instance import socketio
from alerts.email_service import send_email_alert
from utils.notification_utils import create_notification, auto_clear_notifications
import time


# -------------------------
# GLOBAL EMAIL COOLDOWN TRACKER
# -------------------------
last_email_time = 0


# -------------------------
# FETCH SETTINGS FROM DB
# -------------------------
def get_settings():
    db = get_db()

    settings = db.execute(
        "SELECT * FROM settings WHERE id = 1"
    ).fetchone()

    return dict(settings)


# -------------------------
# EMAIL COOLDOWN CHECK
# -------------------------
def can_send_email(settings):
    global last_email_time

    cooldown = settings.get("email_cooldown", 30)

    current_time = time.time()

    if current_time - last_email_time >= cooldown:
        last_email_time = current_time
        return True

    return False


# -------------------------
# MAIN ALERT GENERATION FUNCTION
# -------------------------
def generate_alerts():
    db = get_db()
    auto_clear_notifications()
    # Load user-defined settings
    settings = get_settings()

    # Fetch all events that are not yet turned into alerts
    events = db.execute("""
        SELECT 
            id,
            src_ip,
            dst_ip,
            protocol,
            dst_port,
            attack_type,
            severity,
            category
        FROM firewall_events
        WHERE id NOT IN (SELECT event_id FROM alerts)
    """).fetchall()

    alerts_created = 0

    for event in events:

        severity = event["severity"]

        # -------------------------
        # SEVERITY FILTER (USER CONTROL)
        # -------------------------
        if severity == "HIGH" and settings["alert_high"] == 0:
            continue

        if severity == "MEDIUM" and settings["alert_medium"] == 0:
            continue

        if severity == "LOW" and settings["alert_low"] == 0:
            continue

        # -------------------------
        # INSERT ALERT INTO DATABASE
        # -------------------------
        db.execute("""
            INSERT INTO alerts (
                event_id,
                src_ip,
                dst_ip,
                protocol,
                dst_port,
                attack_type,
                severity,
                category,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'OPEN')
        """, (
            event["id"],
            event["src_ip"],
            event["dst_ip"],
            event["protocol"],
            event["dst_port"],
            event["attack_type"],
            severity,
            event["category"]
        ))

        # -------------------------
        # BUILD ALERT MESSAGE
        # -------------------------
        message = (
            f"{event['attack_type']} from {event['src_ip']} → {event['dst_ip']} "
            f"(Port {event['dst_port']} / {event['protocol']})"
        )

        # -------------------------
        # STORE NOTIFICATION (DB)
        # -------------------------
        create_notification(message, severity)

        # -------------------------
        # REAL-TIME SOCKET PUSH
        # -------------------------
        alert_data = {
            "event_id": event["id"],
            "src_ip": event["src_ip"],
            "dst_ip": event["dst_ip"],
            "protocol": event["protocol"],
            "dst_port": event["dst_port"],
            "attack_type": event["attack_type"],
            "severity": severity,
            "category": event["category"],
            "message": message
        }

        socketio.emit("new_alert", alert_data)

        # -------------------------
        # EMAIL LOGIC (CONTROLLED)
        # -------------------------
        # try:
        #     if settings["email_enabled"] == 1:

        #         allowed = settings["email_severity"]

        #         # Check if severity matches user preference
        #         should_send = (
        #             (allowed == "HIGH" and severity == "HIGH") or
        #             (allowed == "MEDIUM" and severity in ["HIGH", "MEDIUM"])
        #         )

        #         if should_send and can_send_email(settings):
        #             send_email_alert(message)

        # except Exception as e:
        #     print("Email error:", e)
        print("EMAIL SETTINGS:", settings["email_enabled"], settings["email_severity"])
        print("EVENT SEVERITY:", severity)

        try:
            if settings["email_enabled"] == 1:

                allowed = settings["email_severity"]

                should_send = (
                    (allowed == "HIGH" and severity == "HIGH") or
                    (allowed == "MEDIUM" and severity in ["HIGH", "MEDIUM"])
                )

                print("SHOULD SEND:", should_send)

                if should_send:
                    print("PASSED SEVERITY CHECK")

                if should_send and can_send_email(settings):
                    print("SENDING EMAIL NOW")
                    send_email_alert(message)
                else:
                    print("BLOCKED BY COOLDOWN OR CONDITION")

        except Exception as e:
            print("Email error:", e)

        alerts_created += 1

    db.commit()

    return alerts_created