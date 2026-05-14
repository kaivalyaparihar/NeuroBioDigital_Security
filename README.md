# NeuroBioDigital Shield (NBDS) v2.1
## Adaptive Cross-Domain Threat Intelligence System with Correlation and Explainability

> *"Pseudo-SIEM architecture extended to multi-modal cyber-physical threat detection."*

---

### Abstract
NeuroBioDigital Shield (NBDS) is a multi-domain cybersecurity research platform designed to detect and correlate anomalies across disparate biological, neurological, and digital telemetry streams. As cyber-physical systems evolve, the boundary between human physiology and digital infrastructure blurs. NBDS introduces an **Adaptive Correlation Engine (ACE)** that identifies multi-stage attack vectors—such as simultaneous neural signal injection and digital privilege escalation—providing unified risk assessment, **Explainable AI (XAI)** reasoning, **Confidence Justification**, and **Recommended Actions** for incident response.

---

### System Architecture
The platform is built on a decoupled micro-service architecture:

1.  **Neuro-Telemetry Engine**: Utilizes **Isolation Forest** (unsupervised ML) combined with **Z-Score statistical analysis** (hybrid scoring) to detect stochastic spikes in simulated/real EEG spectral bands (Alpha, Beta, Gamma).
2.  **Bio-Threat Detection Engine**: Employs fuzzy signature matching combined with base-frequency deviation analysis to identify pathogenic genomic sequences within FASTA-formatted DNA telemetry.
3.  **Digital Security Engine (Multi-Modal)**: Modular sub-architecture analyzing:
    *   **Audio**: Entropy-based voice spoofing and deepfake detection.
    *   **Image**: Pixel entropy and header consistency analysis for manipulation detection.
    *   **Video**: Temporal frame entropy variance for deepfake video identification.
    *   **Log**: Heuristic correlation for brute-force, IP switching, and privilege escalation.
    *   **Digital Fusion**: Weighted normalization of all sub-analyzers into a unified digital score.
4.  **Adaptive Correlation Engine (ACE v2.1)**: The core intelligence module:
    *   **Adaptive Weighted Scoring** with Impact Matrix multipliers.
    *   **Cross-Domain Correlation** with formal Attack Scenario Definitions.
    *   **Confidence Score Justification** (domain agreement, anomaly strength, recurrence).
    *   **Recommended Action Engine** mapping risk levels to response strategies.
    *   **Trend Analysis** over the last 100 logs (INCREASING, STABLE, DECREASING).

---

### Key Research Features

*   **Explainable AI (XAI)**: Every detection event accompanied by human-readable reasoning.
*   **Hybrid Scoring**: `final_score = 0.6 * ML_score + 0.4 * Statistical_score` across all domains.
*   **Confidence Justification**: Transparent breakdown of confidence factors.
*   **Attack Classification**: Formal taxonomy (Neuro-Digital Hijacking, Bio-Digital Breach, Multi-Modal Deepfake, Cognitive Signal Injection, Unified Multi-Domain Assault).
*   **Recommended Actions**: Automated response strategies per risk/attack combination.
*   **High-Fidelity Simulation + Real Data Support**: Accepts real EEG CSV, FASTA, and log JSON.

---

### Technical Stack

*   **Backend**: Python 3.10+, FastAPI, Scikit-learn (Isolation Forest), Pandas, NumPy.
*   **Frontend**: React 19, Material UI (MUI v9), Chart.js, Axios, Roboto Mono.
*   **Logging**: Persistent JSON-based threat intelligence telemetry.

---

### How to Run

1.  **Automated Launch (Windows)**: Run `run_nbds.bat`.
2.  **Manual Launch**:
    *   **Backend**: `cd backend && pip install -r requirements.txt && python main.py`
    *   **Frontend**: `cd frontend && npm install && npm start`

---

### Limitations

*   Uses simulated data by default (with optional real data ingestion).
*   Employs lightweight ML (Isolation Forest) and heuristic-based detection, not deep learning.
*   Not fully validated against real-world cyber-physical attack datasets.
*   Research prototype — not intended for production deployment without hardening.

---

### Theory Anchors (Viva Reference)

**Why Isolation Forest?**
Efficient for anomaly detection in unlabeled, high-dimensional data. Operates in O(n log n) complexity and requires no labeled training data, making it ideal for unsupervised security telemetry analysis.

**Why Multi-Modal?**
Single-domain SIEMs suffer from "blind spots" — they cannot detect cross-domain attacks (e.g., coordinated neural + digital compromise). Multi-modal fusion enables holistic threat assessment across cyber-physical boundaries.

**Why Hybrid Scoring?**
Combining ML (Isolation Forest) with statistical methods (Z-Score) reduces false positive rates while maintaining sensitivity, providing a more robust detection pipeline than either approach alone.

---

### Future Scope
*   **Real-time EEG Integration**: Support for OpenBCI and other neuro-hardware interfaces.
*   **Genomic SIEM**: Integration with real-world genomic databases (NCBI/GenBank).
*   **Advanced ML**: Implementation of RNNs for deeper temporal anomaly detection.

---
**Author**: Senior Research Team | NBDS Project
**License**: MIT Research Prototype
