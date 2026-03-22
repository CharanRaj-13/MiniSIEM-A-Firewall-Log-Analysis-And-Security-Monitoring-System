# from flask import jsonify
# from analysis.classifier import classify_events
# from auth.rbac import role_required

# @role_required(["admin"])
# def run_classification():
#     classify_events()
#     return jsonify({"message": "Attack classification completed"})

from flask import jsonify
from analysis.classifier import classify_events
from auth.rbac import role_required
from alerts.alert_engine import generate_alerts   # ✅ ADD THIS

@role_required(["admin"])
def run_classification():
    classify_events()

    alerts_created = generate_alerts()  # ✅ TRIGGER ALERT ENGINE HERE

    return jsonify({
        "message": "Attack classification completed",
        "alerts_created": alerts_created
    })