# Security plan

Status: requirements, not implemented controls or a security certification.

## Identity

Invite-only access. Each person has an individual account. Proposed login: verified email/password plus mandatory TOTP enrollment before accessing tenant data. Existing authenticator applications can scan the QR code. Users without an authenticator install a compatible free application; email-only login is not an equivalent fallback for mandatory MFA.

Recovery must be designed and tested before the pilot: support more than one verified factor where the provider allows it; otherwise use a documented administrator-assisted identity check, session revocation and recorded MFA reset. No automated MFA reset based only on an email link. Do not promise provider recovery codes without verifying support.

## Authorization and data

- Tenant-owned records include organization_id and are protected by database RLS.
- Membership and roles are authoritative server-managed records.
- Tenant records and storage objects require membership and the configured authentication assurance level, including direct API access.
- Privileged operations recheck authentication and permissions; request identifiers are never authorization.
- Document buckets are private. Temporary URLs are short-lived and issued only after authorization.
- Audit events record actor, tenant, action, resource and outcome without document contents, secrets or TOTP values.
- Configure rate limits, file-size/type limits, safe rendered output and restricted cross-origin requests.

## PWA and notifications

Cache application shell/assets only; offline screen explains that data access requires connectivity. Push is opt-in per device. Subscriptions belong to an authenticated user and organization and are invalidated on removal/sign-out as appropriate. Push contains a generic event reference, never document contents or patient information. Revalidate access after opening a notification. Push delivery is best-effort; the in-app inbox remains authoritative.

## Release checks

Test cross-tenant read/write/storage denial, anonymous access denial, AAL1 denial for protected records, invite abuse, role escalation, recovery, logout and document access. Configure HTTP security headers, dependency/secret scanning, budgets, error redaction and a backup/restore procedure appropriate to the chosen plan. Review the recovery point and availability limits before accepting real customer work.

## Reporting

Do not post secrets, private documents or exploit details in public issues. Before inviting external users, configure and verify a private vulnerability reporting channel for this repository.
