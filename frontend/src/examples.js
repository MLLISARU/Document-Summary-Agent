export const examples = [
  {
    id: "case-study",
    title: "SaaS ScaleUp Case Study (Business)",
    filename: "saas_scaleup_case_study.txt",
    type: "Business Case Study",
    content: `EXECUTIVE BRIEF: SAAS SCALEUP CORP SCALING PHASE
Written by: Strategic Advisory Group
Date: October 24, 2025

OBJECTIVE
SaaS ScaleUp Corp, a mid-market provider of enterprise customer relationship management (CRM) software, aimed to double its Annual Recurring Revenue (ARR) from $25 million to $50 million within 18 months. The strategic plan focused on entering the European enterprise market, expanding product capabilities with AI-driven analytics, and reducing customer churn from 8% to under 4%.

CHALLENGES
The expansion encountered three major hurdles:
1. Localization and Compliance: European markets required strict compliance with GDPR, local data residency laws, and support for five additional languages.
2. Talent Bottleneck: Engineering talent with experience in generative AI models was in high demand, delaying the release of the predictive analytics module by four months.
3. Customer Churn: An outdated onboarding workflow led to low user adoption in customer service teams, keeping churn high during the first two quarters.

IMPLEMENTATION
To overcome these challenges, management took immediate action:
- Partnered with a European cloud hosting provider to ensure data residency compliance in Germany and France.
- Rewrote the customer onboarding playbook and introduced interactive in-app tutorials, reducing onboarding time by 40%.
- Restructured engineering compensation packages, successfully hiring six senior AI research engineers to accelerate product development.

OUTCOMES & RESULTS
By month 18, SaaS ScaleUp Corp achieved the following results:
- ARR reached $48.2 million, representing 92.8% of the stretch goal.
- European market entry generated $9.5 million in new ARR, exceeding the forecast of $8.0 million.
- Customer churn decreased to 3.5% due to the new onboarding system.
- The AI-driven predictive analytics module was successfully launched, leading to a 15% increase in Average Contract Value (ACV) for new clients.
- Operational margins improved by 2% due to automated cloud provisioning.`
  },
  {
    id: "tech-report",
    title: "Quantum Ledger System (Technical)",
    filename: "quantum_ledger_spec.txt",
    type: "Technical Whitepaper",
    content: `TECHNICAL SPECIFICATION: QUANTUM LEDGER DISTRIBUTED SYSTEM
Author: Dr. Elena Rostova, Chief Systems Architect
Status: Draft v2.4

BACKGROUND
The Quantum Ledger System (QLS) is designed to solve latency and safety constraints in highly concurrent, distributed transactional databases. QLS achieves Byzantine Fault Tolerance (BFT) using a novel hybrid consensus algorithm combining proof-of-authority with directed acyclic graph (DAG) ordering.

PRIMARY GOALS
- Target throughput: >100,000 transactions per second (TPS).
- Transaction settlement time: Under 250 milliseconds.
- Storage footprint: Optimized compression reducing state growth to <1.2GB per million transactions.
- Zero trust cryptography: Integrates lattice-based post-quantum cryptography signatures.

TECHNICAL CHALLENGES
1. Write Lock Contention: High concurrency leads to severe database write lock contention at the hot-spots of the state tree.
2. Network Latency: Global node replication incurs a packet round-trip time (RTT) overhead averaging 120ms, making sub-second consensus coordination difficult.
3. Post-Quantum Keys Size: Lattice-based public-private keys are up to 8x larger than standard ECDSA keys, inflating metadata overhead.

ENGINEERING DESIGN & SOLUTIONS
- We implemented conflict-free replicated data types (CRDTs) to allow asynchronous, lock-free transaction execution on disjoint state sectors.
- Introduced an active-mesh protocol where validation blocks propagate concurrently without waiting for sequential confirmations.
- Designed a custom compression dictionary for key metadata, shrinking post-quantum signature size by 62%.

EVALUATION & RESULTS
Benchmark testing on 100 geographically distributed nodes (AWS clusters) demonstrated:
- Peak throughput reached 108,500 TPS under simulated high load.
- Median settlement latency recorded at 180ms under normal conditions and 240ms under 90% network saturation.
- Storage compression maintained database state at exactly 980MB per million transactions.
- Security audit confirmed resilience against all simulated quantum adversary decrypt attacks.`
  },
  {
    id: "operations",
    title: "GreenEnergy Project Report (Operations)",
    filename: "green_energy_audit_2025.txt",
    type: "Operational Audit",
    content: `OPERATIONAL AUDIT REPORT: GREENENERGY NORTHEAST PROJECTS
Prepared for: Board of Directors
Conducted by: Apex Global Advisory

1. SCOPE AND GOAL
This audit assesses the operational performance, supply chain integrity, and regulatory compliance of GreenEnergy's solar and wind farm installations across the Northeast Region. The goal was to identify operational inefficiencies causing project cost overruns and to outline corrective actions for future wind farm installations.

2. CRITICAL CHALLENGES
During the 12-month audit period, several inefficiencies were documented:
- Supply Chain Delay: Key wind turbine components were delayed at international ports by an average of 45 days, stalling installations.
- Regulatory Compliance: Local zoning law updates in two states forced immediate structural revisions, adding $1.4 million in unplanned engineering costs.
- Weather Disruptions: Unprecedented winter storms reduced solar grid connection speed by 25% during Q1 and Q2.

3. OPTIMIZATION STRATEGIES
The audit recommended, and management implemented, the following strategies:
- Dual Sourcing: Negotiated contracts with domestic backup suppliers for turbine blades and gearboxes.
- Regulatory Liaison Unit: Established a dedicated regulatory team to review local zoning laws 6 months prior to project construction.
- Dynamic Scheduling: Shifted solar grid hookups to spring/summer seasons and focused on internal grid wiring during winter months.

4. AUDIT OUTCOMES
The implementation of the audit recommendations resulted in:
- Supply chain delay decreased from 45 days to under 10 days.
- Overruns in engineering costs were reduced by 85% in subsequent installations.
- Grid connection timelines met the revised target, saving $2.3 million in delay penalties.
- Overall project margin stabilized at 14.8%, close to the company's historical target of 15%.`
  }
];
