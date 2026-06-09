# MAIOS Security Policy

## Secrets

- Never commit `.env`.
- Use `.env.example` only for placeholder variables.
- API keys must stay outside the codebase.

## Personal data

MAIOS may contain names, emails, phone numbers, company data, travel data and documents.

Sensitive modules:

- ODYSSEY;
- contacts;
- documents;
- AI enrichment;
- email or outreach automation.

## Required safeguards

- Input validation with Zod.
- RBAC before sensitive routes.
- AuditLog for create, update, delete and AI enrichment actions.
- Human validation before external communication.
- Retention policy before large imports.
- Deduplication before CRM insertion.

## AI output policy

AI-generated outputs must include:

- source reference when possible;
- confidence score;
- human review state when used for sales, PR, legal, travel or personal data.
