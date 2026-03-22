import os
from flask import Flask, jsonify
from flask_cors import CORS
from socket_instance import socketio
from auth.auth import signup, login
from auth.rbac import role_required
from ingestion.events import ingest_event
from analysis.analysis import run_classification
from alerts.alerts_api import run_alert_engine, get_alerts
from alerts.alert_management import alert_bp
from dashboard.routes import dashboard_bp
from dashboard.settings import settings_bp
from dashboard.analytics_routes import analytics_bp
from collector.log_collector import start_collector
from database.database import get_db
from database.database import close_db
from database.database import init_settings



app = Flask(__name__)
app.teardown_appcontext(close_db)
socketio.init_app(app, async_mode="threading")

CORS(
    app,
    resources={r"/*": {"origins": "*"}},
    allow_headers=["Content-Type", "Authorization"],
    supports_credentials=True
)

# -----Events-----
app.add_url_rule(
    "/api/events",
    "ingest_event",
    ingest_event,
    methods=["POST"]
)

# -----Analysis-----
app.add_url_rule(
    "/api/classify",
    "classify",
    run_classification,
    methods=["POST"]
)

# -----Alerts-----
app.add_url_rule(
    "/api/alerts/run",
    "run_alert_engine",
    run_alert_engine,
    methods=["POST"]
)

app.add_url_rule(
    "/api/alerts",
    "get_alerts",
    get_alerts,
    methods=["GET"]
)

# -----Alert Management-----
app.register_blueprint(alert_bp)

# -----Dashboard(Backend)-----
app.register_blueprint(dashboard_bp)

# -----Analytics Page-----
app.register_blueprint(analytics_bp)

# -----Initialize Settings -----
init_settings()

# ----- Settings Page -----
app.register_blueprint(settings_bp)

# ---- AUTH ROUTES ----
app.add_url_rule("/signup", "signup", signup, methods=["POST"])
app.add_url_rule("/login", "login", login, methods=["POST"])

# ---- TEST PROTECTED ROUTES ----
@app.route("/admin-only")
@role_required(["admin"])
def admin_only():
    return jsonify({"message": "Admin access granted"})

@app.route("/analyst-data")
@role_required(["admin", "analyst"])
def analyst_data():
    return jsonify({"message": "Analyst data access granted"})

@app.route("/viewer-dashboard")
@role_required(["admin", "analyst", "viewer"])
def viewer_dashboard():
    return jsonify({"message": "Viewer dashboard access granted"})

@app.route("/routes")
def routes():
    return jsonify([str(r) for r in app.url_map.iter_rules()])

if __name__ == "__main__":
    if os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        start_collector()

    socketio.run(app, debug=True)
