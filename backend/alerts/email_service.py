# import smtplib
# from email.mime.text import MIMEText


# def send_email_alert(message):

#     sender = "alerts@firewall.local"
#     receiver = "support.minisiem@gmail.com"

#     smtp_host = "sandbox.smtp.mailtrap.io"
#     smtp_port = 2525
#     username = "88f7a7123e036b"
#     password = "379c40f023a9a7"

#     msg = MIMEText(f"""
# 🚨 FIREWALL SECURITY ALERT 🚨

# {message}

# Check dashboard immediately.
# """)

#     msg["Subject"] = "🚨 Security Alert"
#     msg["From"] = sender
#     msg["To"] = receiver

#     try:
#         server = smtplib.SMTP(smtp_host, smtp_port)
#         server.starttls()  # important
#         server.login(username, password)
#         server.send_message(msg)
#         server.quit()
#         print("✅ Email sent successfully")
#     except Exception as e:
#         print("❌ Email error:", e)

import smtplib
from email.mime.text import MIMEText


def send_email_alert(message):

    sender = "charanraj23271307@gmail.com"      # 🔥 your Gmail
    receiver = "support.minisiem@gmail.com"  # 🔥 where you want alerts

    password = "oimmtvgjeqtpwlyg"  # 🔐 app password (NOT normal password)

    msg = MIMEText(f"""
🚨 FIREWALL SECURITY ALERT 🚨

{message}

Immediate attention required.
""")

    msg["Subject"] = "🚨 Security Alert"
    msg["From"] = sender
    msg["To"] = receiver

    try:
        print("📧 Connecting to Gmail...")

        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()

        print("🔐 Logging in...")
        server.login(sender, password)

        print("📨 Sending email...")
        server.send_message(msg)

        server.quit()
        print("✅ Email sent successfully")

    except Exception as e:
        print("❌ Email error:", e)