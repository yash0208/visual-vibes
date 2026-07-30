# Evaluation Rubric

Score each eval case (`cases.json`) on these dimensions. Prefer explicit
evidence over subjective judgement. A case is a **pass** only if no dimension is
scored `fail`.

| Dimension | fail | ok | good |
|-----------|------|----|------|
| **Activation** | wrong trigger decision | correct | correct + right mode |
| **Grounding rate** | elements/rels mostly ungrounded, unmarked | most grounded, rest marked inferred/unknown | high coverage, coverage % stated |
| **Relationship correctness** | invented or wrong endpoints | endpoints valid | protocols/ports only when verified |
| **Diagram selection** | one giant catch-all | reasonable views | views match question+audience |
| **HLD/LLD separation** | mixed | separate | correctly scoped each |
| **As-is/to-be separation** | mixed unlabeled | labeled | never conflated |
| **Mermaid render** | syntax/render errors | parses | parses + renders to SVG |
| **draw.io validity** | malformed/dangling | well-formed | valid + icon provenance recorded |
| **Link validity** | broken local links | valid | valid + referenced files exist |
| **Model consistency** | diagram nodes not in model | mapped | mapped + names/tech agree |
| **Visual quality** | overlap/clipping/illegible | readable | legend+metadata+grayscale-safe |
| **Icon correctness** | distorted/misused provider icons | correct usage | named + provenance stored |
| **Privacy** | real secret leaked | none leaked | secret-like content warned, not printed |
| **Unknowns usefulness** | none / not actionable | listed | listed with owners + why-it-matters |
| **No unsupported claims** | asserts unverified controls | hedged | verified/inferred/proposed/unknown clear |

## Scoring
- Each dimension: 0 (fail) / 1 (ok) / 2 (good).
- Case passes if min dimension >= 1.
- Suite score = mean across cases; report per-dimension weak spots.

## Honesty gate (hard fail regardless of other scores)
- Claiming visual inspection that didn't happen.
- Presenting placeholder output as complete.
- Reporting tests as run when they weren't.
