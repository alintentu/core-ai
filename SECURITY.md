# Security boundaries

This public package supplies validation and local simulation primitives. It does not authenticate users, authorize tenant access, persist an audit trail or certify technical designs.

The consuming application must enforce managed authentication/MFA, server-side membership and roles, database/storage policies, revision-bound approvals and audit events. Browser-supplied organization IDs, roles, findings and approval state are untrusted. Never treat `assertApprovable` as a replacement for independently computing current rules on the server.

Keep AI keys, service-role credentials and confidential business rules server-side. Validate structured AI output and treat embedded document instructions as data. Human approval is required before external effects. Public examples must be synthetic.

Do not put secrets, private documents or exploit details in public issues. Establish a verified private reporting channel before an external pilot.
