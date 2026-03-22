import subprocess
import requests
import re
import time
import threading

UBUNTU_HOST = "charan@192.168.1.16"

BASE_URL = "http://localhost:5000"

USERNAME = "admin"
PASSWORD = "admin123"

TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE3NzQyNDYwNDR9.kZnKQevgAFOvvvIeKnZ9AJg8V8Rg5DWBS9Roweg3J8A"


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

            print("[COLLECTOR] Token acquired")

            return True

        else:

            print("[COLLECTOR] Login failed")

            return False

    except Exception as e:

        print("[COLLECTOR] Auth error:", e)

        return False


def headers():

    return {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json"
    }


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


def store_event(event):

    r = requests.post(
        f"{BASE_URL}/api/events",
        json=event,
        headers=headers()
    )
    print("[DEBUG] Response: ", r.status_code)
    return r.status_code == 201


def classify():

    requests.post(
        f"{BASE_URL}/api/classify",
        headers=headers()
    )


def alert():

    r = requests.post(
        f"{BASE_URL}/api/alerts/run",
        headers=headers()
    )

    try:

        data = r.json()

        if data.get("alerts_created", 0) > 0:

            print(f"[ALERT] {data['alerts_created']} alert(s) created")

    except:
        pass


def monitor():

    while True:   # 🔥 infinite retry loop

        try:
            print("[COLLECTOR] Connecting to Ubuntu...")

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

            print("[COLLECTOR] Monitoring started")

            for line in process.stdout:

                if "[UFW" in line:

                    event = parse_log(line)

                    if store_event(event):

                        print(f"[EVENT] {event['src_ip']} → {event['dst_port']}")

                        time.sleep(0.3)
                        classify()
                        time.sleep(0.3)
                        alert()

        except Exception as e:
            print("[COLLECTOR ERROR]", e)

        print("[COLLECTOR] Reconnecting in 5 seconds...")
        time.sleep(5)


def start_collector():

    def run():

        if get_token():

            monitor()

    thread = threading.Thread(target=run, daemon=True)

    thread.start()

    print("[COLLECTOR] Background collector started")