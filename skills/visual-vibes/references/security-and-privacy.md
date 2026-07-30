# Security & Privacy

## Privacy rules (non-negotiable)
- Never read or reproduce secrets beyond what's needed to identify a control.
- Never place credentials, tokens, private keys, `.env` values, connection
  strings, or customer data in generated documentation.
- When referencing a secret-bearing file, cite the path — never the value.
- `scripts/check_links.py` and a privacy scan should flag suspicious content
  **without printing the secret**.
- For confidential repos, default to the local draw.io integration; document any
  external request the chosen workflow makes.

## Threat-model DFD (when auth / sensitive data / external interfaces / significant infra exist)
Model:
- External entities, processes, data stores, data flows.
- Trust boundaries, entry points, authentication boundaries, authorization
  enforcement points.
- Secrets & key-management systems.
- Sensitive data classifications; encryption points (only when verified).
- Administrative interfaces; third-party integrations.
- Important mitigations.

For each threat/risk record: affected element/flow, preconditions, impact,
existing mitigation, missing mitigation, recommended validation, evidence +
confidence. **Never claim a control exists unless verified.**

## Reference
OWASP Threat Modeling Cheat Sheet — model external entities, processes, stores,
flows, and trust boundaries (possibly at several levels), then review threats,
responses, and testable mitigations.
