from flask import Blueprint, request, jsonify
from database.database import get_db
from collector.log_collector import start_collector

settings_bp = Blueprint("settings", __name__)
collector_running = False


# -------------------------
# GET SETTINGS
# -------------------------
@settings_bp.route("/api/settings", methods=["GET"])
def get_settings():

    db = get_db()

    settings = db.execute(
        "SELECT * FROM settings WHERE id = 1"
    ).fetchone()

    return jsonify(dict(settings))


# -------------------------
# UPDATE SETTINGS
# -------------------------
@settings_bp.route("/api/settings", methods=["PUT"])
def update_settings():

    data = request.json
    db = get_db()

    fields = []
    values = []

    for key, value in data.items():
        fields.append(f"{key} = ?")
        values.append(value)

    values.append(1)  # WHERE id = 1

    query = f"""
        UPDATE settings
        SET {", ".join(fields)}
        WHERE id = ?
    """

    db.execute(query, values)
    db.commit()

    return jsonify({"message": "Settings updated successfully"})

