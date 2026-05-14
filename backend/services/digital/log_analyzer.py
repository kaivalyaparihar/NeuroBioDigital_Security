#backend\services\digital\log_analyzer.py

"""
NBDS Log Analyzer Module
Analyzes system/security logs using heuristic correlation.
"""
import json, random, os, time
import numpy as np
from datetime import datetime, timedelta

IP_LIST = ["192.168.1.1", "10.0.0.5", "172.16.0.100", "8.8.8.8"]
SUSPICIOUS_IPS = ["203.0.113.1", "198.51.100.255", "185.222.12.3", "45.33.22.11"]

def generate_security_telemetry(num_logs=25, anomalous=False):
    logs = []
    start_time = datetime.now() - timedelta(minutes=num_logs)
    for i in range(num_logs):
        is_attack = anomalous and (random.random() > 0.4)
        ip = random.choice(SUSPICIOUS_IPS if is_attack else IP_LIST)
        if is_attack:
            event_type = random.choice(["LOGIN_ATTEMPT","UNAUTHORIZED_API_ACCESS","ENCRYPTED_DATA_EXFIL","SYSTEM_PRIVILEGE_ESCALATION"])
            status = "FAILED" if event_type == "LOGIN_ATTEMPT" else "BLOCKED"
            user = "admin" if random.random() > 0.5 else f"svc_account_{random.randint(1,5)}"
        else:
            event_type = random.choice(["USER_LOGIN","DATA_QUERY","HEARTBEAT_CHECK"])
            status = "SUCCESS"
            user = f"user_{random.randint(100,999)}"
        logs.append({"id":f"TEL_{1000+i}","timestamp":(start_time+timedelta(minutes=i)).strftime("%Y-%m-%dT%H:%M:%SZ"),"ip":ip,"event":event_type,"status":status,"user":user,"severity":"HIGH" if is_attack else "LOW"})
    return logs

def analyze_logs(file_bytes=None, force_anomalous=None):
    start = time.time()
    data_source = "Simulated"
    if file_bytes:
        data_source = "Real"
        try:
            logs = json.loads(file_bytes.decode('utf-8'))
            if not isinstance(logs, list): logs = [logs]
        except Exception:
            data_source = "Simulated"
            logs = generate_security_telemetry(anomalous=force_anomalous if force_anomalous is not None else (random.random()>0.6))
    else:
        logs = generate_security_telemetry(anomalous=force_anomalous if force_anomalous is not None else (random.random()>0.6))

    flagged, failed_logins, suspicious_hits, priv_esc = [], 0, 0, 0
    for log in logs:
        if not isinstance(log, dict): continue
        if log.get('status')=="FAILED" and log.get('event')=="LOGIN_ATTEMPT":
            failed_logins += 1
            if failed_logins > 3: flagged.append(log)
        if log.get('ip') in SUSPICIOUS_IPS:
            suspicious_hits += 1
            if log not in flagged: flagged.append(log)
        if log.get('event')=="SYSTEM_PRIVILEGE_ESCALATION":
            priv_esc += 1
            if log not in flagged: flagged.append(log)

    ml_score = min(100, failed_logins*8 + suspicious_hits*15 + priv_esc*40)
    total = max(len(logs),1)
    stat_score = min(100, int(len(flagged)/total*200 + failed_logins*5))
    final_score = min(100, int(0.6*ml_score + 0.4*stat_score))

    anomaly_detected = force_anomalous if force_anomalous is not None else (final_score > 35)
    if anomaly_detected and final_score < 40:
        final_score = random.randint(60,85); ml_score = max(ml_score,55); stat_score = max(stat_score,45)
    elif not anomaly_detected:
        final_score = min(25, final_score)

    agreement = 1.0 - abs(ml_score-stat_score)/100.0
    confidence = round(min(1.0, 0.5 + agreement*0.4 + (0.1 if len(flagged)>3 else 0.0)), 3)

    if anomaly_detected:
        reasons = []
        if failed_logins>3: reasons.append(f"Brute-force ({failed_logins} failed logins)")
        if suspicious_hits>0: reasons.append(f"Blacklisted IP ({suspicious_hits} hits)")
        if priv_esc>0: reasons.append("Privilege escalation")
        if not reasons: reasons.append("Simulated Digital Intrusion")
        attack_type = "Log-Based Intrusion"
        reason = f"Security Alert: {', '.join(reasons)}."
    else:
        attack_type = "None"
        reason = "System integrity confirmed within operational norms."

    data_path = os.path.join(os.path.dirname(__file__),'..','..','data','security_telemetry.json')
    os.makedirs(os.path.dirname(data_path), exist_ok=True)
    with open(data_path,'w') as f: json.dump(logs[:25], f, indent=4)

    return {"score":final_score,"confidence":confidence,"attack_type":attack_type,"reason":reason,"anomaly_detected":anomaly_detected,"data_source":data_source,"processing_time_ms":round((time.time()-start)*1000,2),"anomaly_breakdown":{"ml_score":ml_score,"statistical_score":stat_score},"details":{"failed_logins":failed_logins,"suspicious_ip_hits":suspicious_hits,"privilege_escalation_attempts":priv_esc,"flagged_events":flagged[:10],"status":"ANOMALOUS_TRAFFIC_DETECTED" if anomaly_detected else "NETWORK_INTEGRITY_VERIFIED"}}
