# from database.database import get_db

# def classify_events():
#     db = get_db()

#     # PORT SCAN DETECTION
#     scans = db.execute("""
#         SELECT src_ip, COUNT(DISTINCT dst_port) AS ports
#         FROM firewall_events
#         GROUP BY src_ip
#         HAVING ports >= 10
#     """).fetchall()

#     for row in scans:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'Port Scan',
#                 severity = 'HIGH'
#             WHERE src_ip = ?
#         """, (row["src_ip"],))

#     # BRUTE FORCE DETECTION
#     brute = db.execute("""
#         SELECT src_ip, dst_port, COUNT(*) AS hits
#         FROM firewall_events
#         GROUP BY src_ip, dst_port
#         HAVING hits >= 5
#     """).fetchall()

#     for row in brute:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'Brute Force',
#                 severity = 'MEDIUM'
#             WHERE src_ip = ?
#               AND dst_port = ?
#         """, (row["src_ip"], row["dst_port"]))

#     # DEFAULT CLASSIFICATION
#     db.execute("""
#         UPDATE firewall_events
#         SET attack_type = 'Suspicious Activity',
#             severity = 'LOW'
#         WHERE attack_type IS NULL
#     """)

#     db.commit()

from database.database import get_db


def classify_events():
    db = get_db()

    # -----------------------------------
    # 1. DoS / Flood Detection (HIGH)
    # -----------------------------------
    dos = db.execute("""
        SELECT src_ip, COUNT(*) AS hits
        FROM firewall_events
        WHERE timestamp >= datetime('now', '-5 seconds')
        GROUP BY src_ip
        HAVING hits >= 80
    """).fetchall()

    for row in dos:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'DoS Attack',
                severity = 'HIGH'
            WHERE src_ip = ?
              AND timestamp >= datetime('now', '-5 seconds')
        """, (row["src_ip"],))

    # -----------------------------------
    # 2. HIGH Brute Force
    # -----------------------------------
    high_brute = db.execute("""
        SELECT src_ip, dst_port, COUNT(*) AS hits
        FROM firewall_events
        WHERE timestamp >= datetime('now', '-10 seconds')
        GROUP BY src_ip, dst_port
        HAVING hits >= 25
    """).fetchall()

    for row in high_brute:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'Brute Force',
                severity = 'HIGH'
            WHERE src_ip = ?
              AND dst_port = ?
              AND timestamp >= datetime('now', '-10 seconds')
              AND attack_type IS NULL
        """, (row["src_ip"], row["dst_port"]))

    # -----------------------------------
    # 3. MEDIUM Brute Force
    # -----------------------------------
    medium_brute = db.execute("""
        SELECT src_ip, dst_port, COUNT(*) AS hits
        FROM firewall_events
        WHERE timestamp >= datetime('now', '-10 seconds')
        GROUP BY src_ip, dst_port
        HAVING hits BETWEEN 5 AND 24
    """).fetchall()

    for row in medium_brute:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'Brute Force Attempt',
                severity = 'MEDIUM'
            WHERE src_ip = ?
              AND dst_port = ?
              AND timestamp >= datetime('now', '-10 seconds')
              AND attack_type IS NULL
        """, (row["src_ip"], row["dst_port"]))

    # -----------------------------------
    # 4. HIGH Port Scan
    # -----------------------------------
    high_scan = db.execute("""
        SELECT src_ip, COUNT(DISTINCT dst_port) AS ports
        FROM firewall_events
        WHERE timestamp >= datetime('now', '-10 seconds')
        GROUP BY src_ip
        HAVING ports >= 15
    """).fetchall()

    for row in high_scan:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'Port Scan',
                severity = 'HIGH'
            WHERE src_ip = ?
              AND timestamp >= datetime('now', '-10 seconds')
              AND attack_type IS NULL
        """, (row["src_ip"],))

    # -----------------------------------
    # 5. MEDIUM Port Scan
    # -----------------------------------
    medium_scan = db.execute("""
        SELECT src_ip, COUNT(DISTINCT dst_port) AS ports
        FROM firewall_events
        WHERE timestamp >= datetime('now', '-10 seconds')
        GROUP BY src_ip
        HAVING ports BETWEEN 5 AND 14
    """).fetchall()

    for row in medium_scan:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'Suspicious Scan',
                severity = 'MEDIUM'
            WHERE src_ip = ?
              AND timestamp >= datetime('now', '-10 seconds')
              AND attack_type IS NULL
        """, (row["src_ip"],))

    # -----------------------------------
    # 6. Targeted Attack (HIGH)
    # -----------------------------------
    targeted = db.execute("""
        SELECT src_ip, dst_ip, COUNT(*) as hits
        FROM firewall_events
        WHERE timestamp >= datetime('now', '-10 seconds')
        GROUP BY src_ip, dst_ip
        HAVING hits >= 30
    """).fetchall()

    for row in targeted:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'Targeted Attack',
                severity = 'HIGH'
            WHERE src_ip = ?
              AND dst_ip = ?
              AND timestamp >= datetime('now', '-10 seconds')
              AND attack_type IS NULL
        """, (row["src_ip"], row["dst_ip"]))

    # -----------------------------------
    # 7. Sensitive Port Access (MEDIUM)
    # -----------------------------------
    sensitive_ports = [22, 23, 21, 3389]

    for port in sensitive_ports:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'Sensitive Port Access',
                severity = 'MEDIUM'
            WHERE dst_port = ?
              AND timestamp >= datetime('now', '-30 seconds')
              AND attack_type IS NULL
        """, (port,))

    # -----------------------------------
    # 8. External Traffic (MEDIUM)
    # -----------------------------------
    external = db.execute("""
        SELECT id FROM firewall_events
        WHERE src_ip NOT LIKE '192.168.%'
          AND src_ip NOT LIKE '127.%'
          AND timestamp >= datetime('now', '-30 seconds')
          AND attack_type IS NULL
    """).fetchall()

    for row in external:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'External Activity',
                severity = 'MEDIUM'
            WHERE id = ?
        """, (row["id"],))

    # -----------------------------------
    # 9. Persistent Attacker (HIGH) - FIXED
    # -----------------------------------
    persistent = db.execute("""
        SELECT src_ip, COUNT(*) as total
        FROM firewall_events
        WHERE timestamp >= datetime('now', '-1 minute')
        GROUP BY src_ip
        HAVING total >= 50
    """).fetchall()

    for row in persistent:
        db.execute("""
            UPDATE firewall_events
            SET attack_type = 'Persistent Threat',
                severity = 'HIGH'
            WHERE src_ip = ?
              AND timestamp >= datetime('now', '-1 minute')
        """, (row["src_ip"],))

    # -----------------------------------
    # 10. Default (LOW)
    # -----------------------------------
    db.execute("""
        UPDATE firewall_events
        SET attack_type = 'Normal Traffic',
            severity = 'LOW'
        WHERE attack_type IS NULL
    """)

    db.commit()
#=============================================================================
#==========================Reclassification===================================
#=============================================================================
# def reclassify_all_events():
#     db = get_db()

#     print("[RECLASSIFY] Resetting all classifications...")

#     # Step 1: Reset everything
#     db.execute("""
#         UPDATE firewall_events
#         SET attack_type = NULL,
#             severity = NULL
#     """)

#     db.commit()

#     print("[RECLASSIFY] Re-applying classification logic...")

#     # -----------------------------------
#     # 1. DoS Detection (GLOBAL)
#     # -----------------------------------
#     dos = db.execute("""
#         SELECT src_ip, COUNT(*) AS hits
#         FROM firewall_events
#         GROUP BY src_ip
#         HAVING hits >= 200
#     """).fetchall()

#     for row in dos:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'DoS Attack',
#                 severity = 'HIGH'
#             WHERE src_ip = ?
#         """, (row["src_ip"],))

#     # -----------------------------------
#     # 2. HIGH Brute Force
#     # -----------------------------------
#     high_brute = db.execute("""
#         SELECT src_ip, dst_port, COUNT(*) AS hits
#         FROM firewall_events
#         GROUP BY src_ip, dst_port
#         HAVING hits >= 50
#     """).fetchall()

#     for row in high_brute:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'Brute Force',
#                 severity = 'HIGH'
#             WHERE src_ip = ?
#               AND dst_port = ?
#               AND attack_type IS NULL
#         """, (row["src_ip"], row["dst_port"]))

#     # -----------------------------------
#     # 3. MEDIUM Brute Force
#     # -----------------------------------
#     medium_brute = db.execute("""
#         SELECT src_ip, dst_port, COUNT(*) AS hits
#         FROM firewall_events
#         GROUP BY src_ip, dst_port
#         HAVING hits BETWEEN 15 AND 49
#     """).fetchall()

#     for row in medium_brute:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'Brute Force Attempt',
#                 severity = 'MEDIUM'
#             WHERE src_ip = ?
#               AND dst_port = ?
#               AND attack_type IS NULL
#         """, (row["src_ip"], row["dst_port"]))

#     # -----------------------------------
#     # 4. HIGH Port Scan
#     # -----------------------------------
#     high_scan = db.execute("""
#         SELECT src_ip, COUNT(DISTINCT dst_port) AS ports
#         FROM firewall_events
#         GROUP BY src_ip
#         HAVING ports >= 30
#     """).fetchall()

#     for row in high_scan:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'Port Scan',
#                 severity = 'HIGH'
#             WHERE src_ip = ?
#               AND attack_type IS NULL
#         """, (row["src_ip"],))

#     # -----------------------------------
#     # 5. MEDIUM Port Scan
#     # -----------------------------------
#     medium_scan = db.execute("""
#         SELECT src_ip, COUNT(DISTINCT dst_port) AS ports
#         FROM firewall_events
#         GROUP BY src_ip
#         HAVING ports BETWEEN 10 AND 29
#     """).fetchall()

#     for row in medium_scan:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'Suspicious Scan',
#                 severity = 'MEDIUM'
#             WHERE src_ip = ?
#               AND attack_type IS NULL
#         """, (row["src_ip"],))

#     # -----------------------------------
#     # 6. Sensitive Ports
#     # -----------------------------------
#     sensitive_ports = [22, 23, 21, 3389]

#     for port in sensitive_ports:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'Sensitive Port Access',
#                 severity = 'MEDIUM'
#             WHERE dst_port = ?
#               AND attack_type IS NULL
#         """, (port,))

#     # -----------------------------------
#     # 7. External Activity
#     # -----------------------------------
#     external = db.execute("""
#         SELECT id FROM firewall_events
#         WHERE src_ip NOT LIKE '192.168.%'
#           AND src_ip NOT LIKE '127.%'
#           AND attack_type IS NULL
#     """).fetchall()

#     for row in external:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'External Activity',
#                 severity = 'MEDIUM'
#             WHERE id = ?
#         """, (row["id"],))

#     # -----------------------------------
#     # 8. Persistent Threat
#     # -----------------------------------
#     persistent = db.execute("""
#         SELECT src_ip, COUNT(*) as total
#         FROM firewall_events
#         GROUP BY src_ip
#         HAVING total >= 300
#     """).fetchall()

#     for row in persistent:
#         db.execute("""
#             UPDATE firewall_events
#             SET attack_type = 'Persistent Threat',
#                 severity = 'HIGH'
#             WHERE src_ip = ?
#         """, (row["src_ip"],))

#     # -----------------------------------
#     # 9. Default LOW
#     # -----------------------------------
#     db.execute("""
#         UPDATE firewall_events
#         SET attack_type = 'Normal Traffic',
#             severity = 'LOW'
#         WHERE attack_type IS NULL
#     """)

#     db.commit()

#     print("[RECLASSIFY] Done ✔")

# if __name__ == "__main__":
#     reclassify_all_events()