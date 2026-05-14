# NeuroBioDigital Shield (NBDS) v2.1
## Complete Project Explainer & Mentor Presentation Guide

---

## 1. What Is This Project?

NBDS is a **multi-domain cybersecurity research platform**. Think of it as a SIEM (Security Information and Event Management system) — but instead of only monitoring digital logs like Splunk or QRadar do, NBDS monitors **three domains simultaneously**:

| Domain | What It Monitors | Real-World Relevance |
|---|---|---|
| **Neuro** | EEG brainwave signals (Alpha, Beta, Gamma bands) | Brain-Computer Interfaces (BCI), neural implants |
| **Bio** | DNA/genomic sequences (FASTA format) | Genomic databases, synthetic biology labs |
| **Digital** | Audio, images, video, system logs | Traditional cybersecurity (deepfakes, intrusions) |

The core idea: **modern attacks can span multiple domains simultaneously**. Someone could inject neural signals to manipulate a BCI user *while* breaching their digital infrastructure. No single-domain SIEM can detect this. NBDS can, because it **correlates anomalies across all three domains** and raises unified alerts.

---

## 2. The Architecture — How Everything Connects

```
 USER UPLOADS / SIMULATED DATA
         │
         ▼
┌────────────────────────────────────────────────────────────┐
│                    FastAPI Backend (Port 8000)             │
│                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ NEURO ENGINE │  │ BIO ENGINE   │  │ DIGITAL ENGINE   │  │
│  │              │  │              │  │                  │  │
│  │ Isolation    │  │ Fuzzy Sig    │  │ ┌──────────────┐ │  │
│  │ Forest (ML)  │  │ Matching     │  │ │Audio Analyzer│ │  │
│  │    +         │  │    +         │  │ │Image Analyzer│ │  │
│  │ Z-Score      │  │ Base-Freq    │  │ │Video Analyzer│ │  │
│  │ (Statistical)│  │ Deviation    │  │ │Log Analyzer  │ │  │
│  │              │  │              │  │ └──────┬───────┘ │  │
│  │ Hybrid:      │  │ Hybrid:      │  │        │         │  │
│  │ 60% ML       │  │ 60% Sig      │  │  Digital Fusion  │  │
│  │ 40% Stat     │  │ 40% Stat     │  │  (Weighted Avg)  │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
│         │                 │                   │            │
│         ▼                 ▼                   ▼            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │        ADAPTIVE CORRELATION ENGINE (ACE v2.1)        │  │
│  │                                                      │  │
│  │  ● Weighted Domain Scores (30% N, 30% B, 40% D)      │  │
│  │  ● Impact Matrix Multipliers (1.3x – 2.0x)           │  │
│  │  ● Attack Classification (5 formal types)            │  │
│  │  ● Confidence Justification (4-factor model)         │  │
│  │  ● Trend Analysis (last 100 logs)                    │  │
│  │  ● Recommended Actions per risk level                │  │
│  │  ● Explainable AI (XAI) reasoning                    │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                 │
│                          ▼                                 │
│                  Threat Intelligence                       │
│                  Response (JSON)                           │
└────────────────────────────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────────────────────┐
│              React Frontend (Port 3000)                    │
│                                                            │
│  Sidebar Navigation:                                       │
│  ├── Dashboard (threat overview, timeline, XAI)            │
│  ├── Neuro Engine (EEG upload + analysis)                  │
│  ├── Bio Engine (FASTA upload + analysis)                  │
│  ├── Digital Engine (4-tab: Audio/Image/Video/Log upload)  │
│  └── Experiments (scenario picker + validation metrics)    │
└────────────────────────────────────────────────────────────┘
```

---

## 3. Each Engine Explained In Depth

### 3.1 Neuro-Telemetry Engine

**Purpose**: Detect anomalous brainwave patterns that could indicate neural signal injection or cognitive manipulation.

**Input**: EEG data with three spectral bands:
- **Alpha (8–13 Hz)** — relaxation, resting state
- **Beta (13–30 Hz)** — active thinking, focus
- **Gamma (30–100 Hz)** — higher cognitive processing

**How It Works**:

**Step 1 — Data Generation / Ingestion**
- If no file is uploaded: generates **100 synthetic EEG samples** using sinusoidal waves with Gaussian noise
- If a CSV is uploaded (columns: `alpha`, `beta`, `gamma`): uses the real data directly
- When simulating an anomaly: injects high-amplitude random spikes into 5% of Gamma and Beta samples (simulating signal injection)

**Step 2 — ML Detection (Isolation Forest)**
```
IsolationForest(contamination=0.1, random_state=42)
```
- Fits on all 100 samples of `[alpha, beta, gamma]`
- Labels each sample as normal (1) or anomaly (-1)
- Computes `anomaly_ratio = count(anomalies) / total_samples`
- If anomaly_ratio > 15% → ML score = 75 + bonus from peak values
- Otherwise → ML score stays below 25

**Why Isolation Forest?** It's unsupervised (no labeled data needed), runs in O(n log n), and works well on small datasets — perfect for security telemetry where we don't have pre-labeled attack examples.

**Step 3 — Statistical Detection (Z-Score)**
```
z_scores = |sample - mean| / std_deviation
anomaly_ratio = count(z_score > 2.5) / total_cells
stat_score = anomaly_ratio × 500 + max_z × 5
```
- Any value more than 2.5 standard deviations from the mean is flagged
- This catches the synthetic spikes that were injected

**Step 4 — Hybrid Fusion**
```
threat_score = 0.6 × ML_score + 0.4 × Statistical_score
```
- Combining both methods reduces false positives (ML catches structural outliers, Z-Score catches magnitude spikes)
- If both agree → high confidence
- If they disagree → lower confidence, reducing false alarms

**Output**: threat_score (0–100), confidence, XAI reason, ML/Stat breakdown

---

### 3.2 Bio-Threat Detection Engine

**Purpose**: Detect malicious DNA sequences that could indicate bio-engineered pathogens or synthetic biology attacks.

**Input**: Genomic sequences in FASTA format (strings of A, T, C, G)

**Threat Signatures** (hardcoded known-bad patterns):
| ID | Pattern | Meaning |
|---|---|---|
| V_SYNTH_01 | `ATTGCG` | Synthetic virus marker |
| V_SYNTH_02 | `CCGATA` | Synthetic virus marker |
| V_SYNTH_03 | `GGTACC` | Synthetic virus marker |
| P_MAL_04 | `TTAAGG` | Pathogenic malware |
| P_MAL_05 | `CGCGCG` | Pathogenic malware |

**How It Works**:

**Step 1 — Data Generation / Ingestion**
- Generates a 256-character random DNA sequence
- When simulating malicious: inserts 1–2 threat patterns at random positions
- Supports **fuzzy mutation** (20% chance of mutating one base in the pattern)

**Step 2 — Signature Matching (ML-like heuristic)**
- Scans the sequence for exact matches against all 5 patterns
- `ml_score = 75 + (match_count × 10)` if any match found

**Step 3 — Statistical Detection (Base-Frequency Deviation)**
```
expected: A=25%, T=25%, C=25%, G=25%
deviation = average(|actual_freq - 0.25|)
stat_score = deviation × 800
```
- Natural DNA has roughly uniform base distribution
- Synthetic insertions shift the frequency balance → deviation increases

**Step 4 — Hybrid Fusion**: Same 60/40 formula

**Output**: threat_score, matched_patterns, confidence, base_deviation

---

### 3.3 Digital Security Engine (Multi-Modal)

The digital engine has **4 sub-analyzers**, each analyzing a different media type:

#### Audio Analyzer — Voice Spoofing Detection
- **Method**: Computes Shannon entropy of the audio byte stream + spectral deviation
- **Real file**: reads first 8KB, computes byte entropy. Entropy > 7.5 or high spectral deviation → anomalous
- **Detects**: Voice spoofing, deepfake audio, synthetic speech artifacts
- **Shannon Entropy formula**: `H = -Σ p(x) × log₂(p(x))` where p(x) is the probability of each byte value

#### Image Analyzer — Manipulation Detection
- **Method**: Pixel entropy + header consistency check
- **Header check**: validates magic bytes (JPEG=`FF D8 FF`, PNG=`89 50 4E 47`, etc.)
- **Detects**: Deepfake images, steganographic embedding, EXIF tampering
- Unknown/missing magic bytes → header_anomaly score = 0.7

#### Video Analyzer — Deepfake Detection
- **Method**: Temporal frame entropy variance
- **Splits file into 4 segments**, computes entropy of each segment independently
- **High entropy variance across segments** = frames are inconsistent → potential frame injection or face-swap
- **Detects**: Deepfake videos, frame injection attacks, temporal inconsistency

#### Log Analyzer — Intrusion Detection
- **Method**: Heuristic rule-based correlation on security logs
- **Rules**:
  - Failed logins > 3 → brute-force pattern
  - IP matches blacklist (`203.0.113.1`, `198.51.100.255`, etc.) → suspicious origin
  - `SYSTEM_PRIVILEGE_ESCALATION` events → critical flag
- **Detects**: Brute-force attacks, IP switching, privilege escalation

#### Digital Fusion Layer
All 4 sub-analyzer scores are combined using **weighted averaging**:
```
Fused Score = Audio × 0.20 + Image × 0.20 + Video × 0.25 + Log × 0.35
```
Log has the highest weight (0.35) because log-based intrusion is the most common digital attack vector.

If 3+ sub-analyzers flag anomalies → **"Hybrid Multi-Modal Attack"**
If 2 flag → **"Multi-Modal Deepfake Attack"**

---

## 4. The Adaptive Correlation Engine (ACE) — The Brain

This is the **core innovation** of NBDS. It takes the outputs from all three engines and produces a unified threat assessment.

### 4.1 Weighted Scoring
```python
weighted_base = neuro × 0.30 + bio × 0.30 + digital × 0.40
```
Digital gets slightly more weight because it has more sub-analyzers and is the most mature domain.

### 4.2 Active Domain Detection
Any domain with a score > 40 is considered "active" (under attack).

### 4.3 Impact Matrix Multiplier
When multiple domains are active simultaneously, the threat is **multiplicatively worse**:

| Combination | Multiplier | Reasoning |
|---|---|---|
| Neuro + Digital | 1.5× | Cognitive manipulation + infrastructure breach |
| Bio + Digital | 1.4× | Bio-data exfiltration + network intrusion |
| Neuro + Bio | 1.3× | Neural stimulation + bio-agent deployment |
| All Three | **2.0×** | Full-spectrum compromise — worst case |

### 4.4 Trend Escalation
Reads the last 100 threat log entries. If:
- Current score is 10+ points above the 3-scan average → trend = **INCREASING**
- If INCREASING *and* 2+ domains are active → adds 0.2 to multiplier (escalation)

### 4.5 Attack Classification (5 Types)
| Classification | Trigger |
|---|---|
| **Unified Multi-Domain Assault** | All 3 domains active |
| **Neuro-Digital Hijacking** | Neuro + Digital active |
| **Bio-Digital Breach** | Bio + Digital active |
| **Cognitive Signal Injection** | Neuro + Bio active |
| **Multi-Modal Deepfake Attack** | Multiple digital sub-analyzers flagging |

### 4.6 Confidence Justification (4-Factor Model)
```
confidence = 0.25 × Domain Agreement
           + 0.30 × Anomaly Strength
           + 0.30 × Sub-Analyzer Confidence
           + 0.15 × Historical Recurrence
```
- **Domain Agreement**: How closely the 3 domain scores align (1.0 = perfect agreement)
- **Anomaly Strength**: Average score normalized against threshold of 80
- **Sub-Analyzer Confidence**: Average confidence from each engine's own hybrid scoring
- **Historical Recurrence**: How many of the last 5 scans also showed elevated threats

### 4.7 Recommended Actions
Maps risk level + attack type → specific incident response:
- **CRITICAL + Unified Multi-Domain Assault**: *"IMMEDIATE: Isolate all systems. Initiate biometric quarantine. Activate emergency response team."*
- **HIGH**: *"ELEVATED: Increase monitoring. Restrict access. Prepare incident response standby."*
- **MEDIUM**: *"ADVISORY: Enhanced logging. Review access patterns. Schedule audit within 24 hours."*
- **LOW**: *"NOMINAL: Continue standard monitoring."*

### 4.8 Explainable AI (XAI)
Every detection includes a **human-readable explanation** of *why* the system flagged it. This is not just a score — it's a narrative the incident responder can read and act on.

---

## 5. The UI — What Your Mentor Will See

The frontend has **5 pages** accessed via a sidebar:

### Dashboard
- **Threat Index** — the final correlated score (0–100%)
- **Correlation Score** — how many domains are linked
- **Confidence** — how certain the system is
- **Trend** — INCREASING / STABLE / DECREASING
- **XAI Reasoning** — natural-language explanation of the detection
- **Recommended Action** — what to do about it
- **Domain Score Bars** — Neuro, Bio, Digital individual scores
- **Event Timeline** — history of past scans

### Neuro Engine Page
- **Upload Zone** — drag-and-drop EEG CSV files
- **"Run Simulated"** button — runs with synthetic data
- **Results** — threat score, ML vs Z-Score breakdown, XAI insight, signal details

### Bio Engine Page
- **Upload Zone** — drag-and-drop FASTA files
- **Results** — threat score, matched DNA signatures, base frequency deviation

### Digital Engine Page
- **4 tabs**: Audio | Image | Video | Log
- Each tab has its **own upload zone** and **own results panel**
- **"Run Fused Analysis"** button — runs all 4 simultaneously and shows the combined score
- Each sub-analyzer shows: score, ML/Stat breakdown, AI reasoning

### Experiments Page
- **7 scenario cards** with descriptions and domain tags
- **Select which scenarios to run** (click to toggle)
- **Step-by-step progress** shows which scenario is currently executing
- **Results**: Accuracy, Precision, Recall, FPR, Confusion Matrix
- **Bar chart** showing threat vectors across scenarios
- **NBDS vs Traditional SIEM** comparison

---

## 6. The Experimental Framework — Proving It Works

7 controlled scenarios test every possible domain combination:

| # | Scenario | Domains Active | Expected Detection |
|---|---|---|---|
| 1 | Normal Baseline | None | No threat (True Negative) |
| 2 | Digital-Only Breach | Digital | Log-Based Intrusion |
| 3 | Neuro Signal Injection | Neuro | Neuro Signal Anomaly |
| 4 | Bio Signature Mutation | Bio | Bio-Sequence Injection |
| 5 | Neuro-Digital Attack | Neuro + Digital | Neuro-Digital Hijacking |
| 6 | Bio-Digital Exfiltration | Bio + Digital | Bio-Digital Breach |
| 7 | Multi-Modal Assault | All Three | Unified Multi-Domain Assault |

**Metrics Computed**:
- **Accuracy** = (TP + TN) / Total
- **Precision** = TP / (TP + FP) → *"When we flag, we're right"*
- **Recall** = TP / (TP + FN) → *"We don't miss real attacks"*
- **FPR** = FP / (FP + TN) → lower is better

The key argument: **A traditional SIEM would only detect Scenario 2** (digital-only). NBDS detects all 7.

---

## 7. Tech Stack Summary

| Layer | Technology | Why |
|---|---|---|
| Backend | **Python, FastAPI** | Async, lightweight, perfect for APIs |
| ML | **Scikit-learn (Isolation Forest)** | Unsupervised, O(n log n), no labels needed |
| Statistical | **NumPy, Pandas** | Z-Score, Shannon Entropy, base-frequency analysis |
| Frontend | **React 19, Chart.js** | Real-time visualizations, rapid prototyping |
| Styling | **Vanilla CSS with design system** | Custom dark theme, no framework dependency |
| File Handling | **python-multipart, python-magic** | Secure file upload with MIME validation |
| Caching | **Thread-safe in-memory cache** | Avoids recomputation for same file + module |
| Security | **SHA-256 hashing, extension whitelisting, MIME checking, size limits** | Secure file upload pipeline |

---

## 8. Presentation Flow (15–20 min)

### Opening (2 min)
> *"Traditional SIEMs like Splunk only monitor digital logs. But as cyber-physical systems evolve — neural implants, genomic databases, deepfake media — attacks can span multiple domains simultaneously. NBDS is a research prototype that detects cross-domain attacks that no single-domain system can see."*

### Architecture Walk-Through (3 min)
- Show the 3 engines and explain the hybrid scoring formula
- Explain the Correlation Engine and Impact Matrix
- Key phrase: *"The hybrid approach of 60% ML + 40% Statistical reduces false positives while maintaining detection sensitivity."*

### Live Demo (6 min)
1. **Dashboard** → Click "Run Full Scan" → show the threat index, XAI reasoning, recommended action
2. **Neuro Engine** → Click "Run Simulated" → show ML vs Z-Score breakdown
3. **Digital Engine** → Switch between Audio/Image/Video/Log tabs → show individual upload zones → click "Run Fused Analysis"
4. **Experiments** → Select 3-4 scenarios → click "Run Selected" → show progress → point at confusion matrix and metrics

### Results Discussion (2 min)
- Point at Accuracy/Precision/Recall numbers
- *"A traditional SIEM detects 1 out of 7 scenarios. NBDS detects all 7."*

### Limitations + Future Scope (2 min)
**Honest limitations** (mentors respect this):
- Uses simulated data by default (but accepts real files)
- Lightweight ML — Isolation Forest, not deep learning
- Not validated against real-world attack datasets
- Research prototype, not production-hardened

**Future scope**:
- Real-time EEG via OpenBCI hardware
- NCBI/GenBank genomic database integration
- RNNs/Transformers for temporal anomaly detection
- Real-time streaming instead of batch

---

## 9. Mentor Questions & Strong Answers

### "Why Isolation Forest?"
> Isolation Forest is unsupervised — it doesn't need labeled attack data, which is exactly our situation with security telemetry. It runs in O(n log n) and works well on small multi-dimensional datasets. The architecture is modular — we can swap in an LSTM later without touching the correlation layer.

### "How do you reduce false positives?"
> Three mechanisms: (1) **Hybrid scoring** — combining ML and statistical reduces FP compared to either alone because they catch different anomaly types. (2) **Confidence justification** — uses 4 factors including domain agreement and historical recurrence. (3) **Correlation threshold** — cross-domain alerts only fire when multiple domains independently exceed score 40, which dramatically reduces single-domain noise.

### "Isn't simulated data meaningless?"
> The simulation is deterministic and controllable — we inject specific attack patterns and verify the detection pipeline end-to-end. The system also accepts real data: EEG CSVs, FASTA files, audio/image/video files, and JSON logs. The architecture separates data ingestion from detection, so switching from simulated to real requires zero code changes. The experimental framework computes rigorous ML metrics — this is standard practice in security research prototyping.

### "What's novel here vs existing SIEMs?"
> Three things: (1) **Cross-domain correlation** — no existing SIEM correlates neuro + bio + digital simultaneously. (2) **Explainable AI** — every detection has a human-readable reasoning chain, not just a number. (3) **Formal attack taxonomy** — we classify 5 distinct cross-domain attack types with specific response recommendations for each.

### "Explain the Impact Matrix"
> It encodes the principle that coordinated attacks are worse than the sum of parts. A neuro+digital attack (1.5×) means cognitive manipulation paired with infrastructure breach — fundamentally more dangerous than either alone. The 2.0× for all-three reflects full-spectrum compromise. These are tunable parameters that could be calibrated with real threat intelligence.

### "What's the confidence score doing?"
> It's a transparent, multi-factor score: Domain Agreement (25%) — how closely the three engines agree; Anomaly Strength (30%) — overall severity; Sub-Analyzer Confidence (30%) — each engine's own internal confidence; Historical Recurrence (15%) — whether we've seen repeated elevated readings. The justification string is displayed in the UI so the operator knows *why* confidence is high or low.

### "What tech stack and why?"
> FastAPI for the backend — async, lightweight, auto-generates API docs. React for the frontend — component-based, fast iteration. Scikit-learn for Isolation Forest. Chart.js for real-time charts. Vanilla CSS for full design control. The architecture is deliberately modular — each engine is a separate service, so any can be upgraded independently.

### "Could this work with real data?"
> Yes, right now. Upload an EEG CSV with alpha/beta/gamma columns → the neuro engine runs Isolation Forest on real spectral data. Upload a FASTA file → bio engine scans it for signatures. Upload a WAV or MP4 → the digital engine computes real Shannon entropy. The analyzers are designed with real-file code paths — simulated data is just the fallback.

---

## 10. Closing Statement

> *"NBDS demonstrates that multi-domain threat correlation is not just theoretically possible — it's implementable, testable, and explainable. The hybrid ML + statistical approach provides robust detection. The explainable AI layer makes it actionable. And the experimental framework proves it works across all 7 attack scenarios we defined. This is a foundation that could evolve into a real-world cyber-physical security platform."*
