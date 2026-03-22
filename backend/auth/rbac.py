from flask import request, jsonify
import jwt
from functools import wraps
from auth.auth import SECRET_KEY


def role_required(allowed_roles):
    def decorator(fn):

        @wraps(fn)
        def wrapper(*args, **kwargs):

            # --------- Allow CORS preflight requests ----------
            # Browsers send an OPTIONS request before GET/POST when using Authorization header.
            # That request does NOT contain the token, so we must allow it.
            if request.method == "OPTIONS":
                return "", 200

            # --------- Read Authorization header safely ----------
            auth_header = request.headers.get("Authorization") or request.headers.get("authorization")

            if not auth_header:
                return jsonify({"error": "Token missing"}), 401

            parts = auth_header.split()

            if len(parts) != 2 or parts[0] != "Bearer":
                return jsonify({"error": "Invalid Authorization header"}), 401

            token = parts[1]

            # --------- Decode JWT ----------
            try:
                payload = jwt.decode(
                    token,
                    SECRET_KEY,
                    algorithms=["HS256"]
                )

                # Attach user information to request
                request.user = payload

            except jwt.ExpiredSignatureError:
                return jsonify({"error": "Token expired"}), 401

            except jwt.InvalidTokenError:
                return jsonify({"error": "Invalid token"}), 401

            # --------- Role check ----------
            if payload.get("role") not in allowed_roles:
                return jsonify({"error": "Access denied"}), 403

            return fn(*args, **kwargs)

        return wrapper

    return decorator