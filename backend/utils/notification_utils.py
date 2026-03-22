from database.database import get_db
from datetime import datetime, timedelta
import re


def extract_key(message):
    """
    Extract src_ip and attack type from message
    """
    attack_match = re.match(r"(.*?) from", message)
    ip_match = re.search(r"from (.*?) →", message)

    attack_type = attack_match.group(1) if attack_match else "UNKNOWN"
    src_ip = ip_match.group(1) if ip_match else "UNKNOWN"

    return attack_type, src_ip


def create_notification(message, severity):
    db = get_db()

    attack_type, src_ip = extract_key(message)

    # Check recent similar attack (same IP + attack type)
    recent = db.execute("""
        SELECT message, created_at FROM notifications
        ORDER BY created_at DESC
        LIMIT 10
    """).fetchall()

    now = datetime.utcnow()

    for row in recent:
        old_attack, old_ip = extract_key(row["message"])

        if old_attack == attack_type and old_ip == src_ip:
            last_time = datetime.strptime(row["created_at"], "%Y-%m-%d %H:%M:%S")

            if now - last_time < timedelta(seconds=15):
                return  # Skip duplicate

    # Insert if unique enough
    db.execute("""
        INSERT INTO notifications (message, severity)
        VALUES (?, ?)
    """, (message, severity))

    db.commit()

def auto_clear_notifications():
    db = get_db()

    # Get auto clear time from settings
    setting = db.execute("""
        SELECT auto_clear_time FROM settings WHERE id = 1
    """).fetchone()

    if not setting:
        return

    hours = setting["auto_clear_time"]

    # Delete old notifications
    db.execute(f"""
        DELETE FROM notifications
        WHERE created_at <= datetime('now', '-{hours} hours')
    """)

    db.commit()