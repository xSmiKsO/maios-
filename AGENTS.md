# AGENTS.md — Rules for AI Coding Agents

## Mission

Build MAIOS V0 without over-engineering.

## Mandatory reading order

1. `docs/ai/context.md`
2. `docs/ai/security-policy.md`
3. `docs/ai/testing-policy.md`
4. `docs/architecture/architecture-v0.md`
5. The module impacted by the change

## Non-negotiable rules

- Do not introduce a new framework without explicit approval.
- Do not create microservices.
- Do not hardcode secrets.
- Do not perform destructive DB changes without migration notes.
- Do not change architecture silently.
- Do not bypass Zod validation at API boundaries.
- Do not let AI outputs mutate business-critical data without human validation.
- Every sensitive action must create an audit log.

## Development style

Prefer the smallest useful change.

```txt
Read context
→ Identify module
→ Propose minimal change
→ Modify few files
→ Add/adjust tests
→ Document risk
→ Provide rollback note
```

## Output requirements

Every pull request or AI change summary should include:

- changed files;
- reason;
- test status;
- security impact;
- data migration impact;
- rollback strategy.
