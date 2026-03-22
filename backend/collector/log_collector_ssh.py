import subprocess
import requests
import re
import time

UBUNTU_HOST = "charan@192.168.1.12"

BASE_URL = "http://localhost:5000"

USERNAME = "admin"
PASSWORD = "admin123"

TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE3NzQwNjY4MzF9.J4Z_DNNnDKLN0ne4Q2uTntYaVXvKQhcoysWPsM5HF28"


# -------------------------
# AUTHENTICATION
# -------------------------

def get_token():

    global TOKEN

    try:

        response = requests.post(
            f"{BASE_URL}/login",
            json={
                "username": USERNAME,
                "password": PASSWORD
            }
        )

        if response.status_code == 200:

            TOKEN = response.json()["token"]

            print("[AUTH] Token acquired")

            return True

        else:

            print("[AUTH ERROR]", response.text)

            return False

    except Exception as e:

        print("[AUTH EXCEPTION]", e)

        return False


def get_headers():

    return {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json"
    }


# -------------------------
# LOG PARSING
# -------------------------

def parse_log(line):

    src_ip = re.search(r"SRC=(\S+)", line)
    dst_ip = re.search(r"DST=(\S+)", line)
    proto = re.search(r"PROTO=(\S+)", line)
    spt = re.search(r"SPT=(\d+)", line)
    dpt = re.search(r"DPT=(\d+)", line)
    interface = re.search(r"IN=(\S+)", line)

    action = "BLOCK" if "[UFW BLOCK]" in line else "ALLOW"

    return {
        "action": action,
        "interface": interface.group(1) if interface else "unknown",
        "src_ip": src_ip.group(1) if src_ip else "unknown",
        "dst_ip": dst_ip.group(1) if dst_ip else "unknown",
        "protocol": proto.group(1) if proto else "unknown",
        "src_port": spt.group(1) if spt else "0",
        "dst_port": dpt.group(1) if dpt else "0",
        "category": "Firewall"
    }


# -------------------------
# API CALLS
# -------------------------

def send_event(event):

    try:

        response = requests.post(
            f"{BASE_URL}/api/events",
            json=event,
            headers=get_headers()
        )

        if response.status_code == 201:

            print(f"[EVENT] Stored: {event['src_ip']} → Port {event['dst_port']}")

            return True

        else:

            print("[ERROR] Event storage failed:", response.text)

            return False

    except Exception as e:

        print("[ERROR] Event exception:", e)

        return False


def run_classification():

    try:

        response = requests.post(
            f"{BASE_URL}/api/classify",
            headers=get_headers()
        )

        if response.status_code == 200:

            print("[CLASSIFIER] Completed")

    except Exception as e:

        print("[ERROR] Classification exception:", e)


# def run_alert_engine():

#     try:

#         response = requests.post(
#             f"{BASE_URL}/api/alerts/run",
#             headers=get_headers()
#         )

#         if response.status_code == 200:

#             data = response.json()

#             count = data.get("alerts_created", 0)

#             if count > 0:

#                 print(f"[ALERT] {count} new alert(s) created")

#     except Exception as e:

#         print("[ERROR] Alert engine exception:", e)


# -------------------------
# REAL-TIME MONITOR
# -------------------------

def monitor():

    ssh_command = [
        "ssh",
        UBUNTU_HOST,
        "tail -F /var/log/ufw.log"
    ]

    process = subprocess.Popen(
        ssh_command,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )

    print("\n[SYSTEM] Real-time log collector started...\n")

    for line in process.stdout:

        if "[UFW" in line:

            event = parse_log(line)

            if send_event(event):

                # ensure DB commit completes
                time.sleep(0.3)

                run_classification()

                time.sleep(0.3)

                run_alert_engine()


# -------------------------
# MAIN
# -------------------------

if __name__ == "__main__":

    if get_token():

        monitor()

    else:

        print("[SYSTEM] Authentication failed")