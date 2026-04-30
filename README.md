# 🚨 MiniSIEM – Firewall Log Analysis & Security Monitoring System

> A real-time Security Information and Event Management (SIEM) system built to monitor, analyze, and visualize firewall logs with intelligent attack detection and alerting.

---

## 📌 Overview

MiniSIEM is an advanced **Firewall Security Analytics System** designed to simulate a **Security Operations Center (SOC)**.

It ingests firewall logs, processes them through classification and alert engines, and provides real-time insights through a dynamic dashboard.

---

## 🎯 Key Features

### 🔐 Authentication & Security
- JWT-based authentication  
- Protected frontend routes  
- Secure session handling  

### 📡 Log Collection
- SSH-based remote log collection  
- UFW firewall log parsing  
- Continuous log ingestion  

### 🧠 Attack Classification
- Detects:
  - Brute force attacks  
  - Port scans  
  - Suspicious activity  
  - Normal traffic  
- Rule-based detection engine  

### 🚨 Alert Engine
- Severity-based alerts  
- Email notification system  
- Configurable alert rules  

### 📊 Dashboard
- Attack timeline  
- Severity distribution  
- Attack type distribution  
- Top attackers  
- Live SOC-style event feed  
- Real-time updates  

### 📊 Analytics
- Trend analysis  
- Attack insights  
- Data aggregation  

### 🔔 Notifications
- Toast notifications  
- Browser alerts  
- Email alerts  

### ⚙️ Settings
- Alert toggles  
- Email configuration  
- Notification preferences  

---

## 🏗️ Tech Stack

Frontend:
- React.js  
- Axios  
- Chart libraries  

Backend:
- Flask (Python)  
- REST APIs  
- JWT  

Database:
- SQLite  

Other:
- SSH (log collection)  
- GeoIP (attack mapping)  

---

## 📂 Project Structure

    backend/
    │
    ├── alerts/
    │   ├── alert_engine.py
    │   ├── alert_management.py
    │   ├── alert.py
    │   └── email_service.py
    │
    ├── analytics/
    │   ├── analyze.py
    │   ├── classify.py
    │   └── auth.py
    │
    ├── collector/
    │   ├── log_collector_ssh.py
    │   └── real_time_log_collector.py
    │
    ├── dashboard/
    │   ├── analytics_routes.py
    │   └── routes.py
    │
    ├── database/
    │   ├── firewall.db
    │   ├── firewall_db.py
    │   └── firewall.db-wal
    │
    ├── ingestion/
    │   └── events.py
    │
    ├── utils/
    │   └── notification_utils.py
    │
    ├── firewall.db
    ├── socket_instance.py
    └── .env

    frontend/
    │
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── charts/
    │   ├── layout/
    │   ├── pages/
    │   ├── styles/
    │   ├── App.jsx
    │   └── main.jsx
    │
    ├── index.html
    ├── package.json
    └── package-lock.json

    root/
    ├── .gitignore
    ├── README.md
    └── test_token.txt

---

## ⚙️ Installation & Setup

### 1. Clone Repository

    git clone https://github.com/CharanRaj-13/MiniSIEM-A-Firewall-Log-Analysis-And-Security-Monitoring-System.git
    cd MiniSIEM-A-Firewall-Log-Analysis-And-Security-Monitoring-System

---

### 2. Backend Setup

    cd backend
    pip install -r requirements.txt
    python app.py

---

### 3. Frontend Setup

    cd frontend
    npm install
    npm start

---

### 4. Access Application

    http://localhost:3000

---

## 🔄 Workflow

1. Logs generated in firewall (UFW) in Ubuntu Server
2. Logs collected via SSH  in WIndows 11
3. Events parsed and stored in SQLite  
4. Classification engine detects attack type  
5. Alert engine evaluates severity  
6. Dashboard displays real-time insights  

---

## 🚀 Future Enhancements

- Machine learning-based anomaly detection  
- Threat intelligence integration  
- Advanced SIEM correlation rules  
- Cloud deployment  
- Mobile app  
- Automated attack simulation  

---

## 🧠 Learning Outcomes

- SIEM architecture design  
- Log ingestion pipelines  
- Attack detection systems  
- RBAC & JWT authentication  
- Full-stack development  
- Real-time dashboards  


---

## 🧩 Final Note

MiniSIEM is not just a project — it's a compact SOC engine where raw logs transform into actionable intelligence.
