import sqlite3
import re
import uuid
import time
from datetime import datetime

DB_PATH = "firewall.db"
LOG_PATH = "/var/log/ufw.log"

def classify_attack(dst_port, action):
    if action == "BLOCK" and dst_port == "22":
        return "Brute Force", "CRITICAL", "Authentication"
    elif action == "BLOCK":
        return "Port Scan", "WARNING", "Recon"
    else:
        return "Normal Traffic", "INFO", "Network"

def parse_log(line):
    src = re.search(r"SRC=(\S+)", line)
    dst = re.search(r"DST=(\S+)", line)
    proto = re.search(r"PROTO=(\S+)", line)
    spt = re.search(r"SPT=(\d+)", line)
    dpt = re.search(r"DPT=(\d+)", line)
    interface = re.search(r"IN=(\S+)", line)

    action = "BLOCK" if "[UFW BLOCK]" in line else "ALLOW"
    dst_port = dpt.group(1) if dpt else None

    attack_type, severity, category = classify_attack(dst_port, action)

    return (
        datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        src.group(1) if src else None,
        dst.group(1) if dst else None,
        proto.group(1) if proto else None,
        spt.group(1) if spt else None,
        dst_port,
        action,
        severity,
        attack_type,
        str(uuid.uuid4()),
        interface.group(1) if interface else None,
        category
    )

def insert_event(event):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO firewall_events (
            timestamp, src_ip, dst_ip, protocol,
            src_port, dst_port, action, severity,
            attack_type, session_id, interface, category
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, event)

    conn.commit()
    conn.close()

def monitor():
    print("Real-time UFW monitoring started...")

    with open(LOG_PATH, "r") as file:
        file.seek(0, 2)

        while True:
            line = file.readline()

            if not line:
                time.sleep(0.5)
                continue

            if "[UFW" in line:
                event = parse_log(line)
                insert_event(event)

                print(f"Detected: {event[1]} → Port {event[5]} ({event[8]})")

if __name__ == "__main__":
    monitor()