# MAIOS AI Context

MAIOS is the Meristina AI Operation System.

It helps Meristina Group design, sell, organize, operate and measure event, B2B, cultural, institutional, media and business tourism projects.

## V0 scope

The first version focuses on:

- Project / Event;
- Company;
- Contact;
- Document;
- Task;
- Decision;
- AuditLog;
- MarketBrief;
- ConceptNote.

## Module philosophy

```txt
PULSE understands markets.
NOVA shapes concepts.
MEXA collects raw data.
MERLIN enriches and scores.
HERMES manages CRM lifecycle.
EVENT CORE operates events.
MATCHA organizes B2B matchmaking.
STUDIO manages media and PR.
ODYSSEY manages delegations and business tourism.
AEGIS protects the system.
CONTROL TOWER measures and learns.
```

## Anti-overengineering rule

The target vision is broad. The V0 implementation is intentionally simple.

Use:

- one monorepo;
- one API;
- one PostgreSQL database;
- one worker;
- one dashboard;
- clear modules;
- audit logs;
- human validation for sensitive actions.

Avoid:

- microservices;
- Kubernetes;
- autonomous multi-agent systems;
- custom workflow engines;
- custom CRM framework;
- unbounded scraping;
- unvalidated AI actions.
