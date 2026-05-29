# Phase 6 Security Audit Checklist

## RLS And Data Access

- Public users can read only approved fan creations and visible comments.
- Fan creation uploads are private storage objects; public pages use signed URLs generated server-side.
- New fan creations are pending by default and require admin approval before public display.
- Credit purchases use the service-role ledger path and idempotent mock checkout completion.
- Copyright reports are public-write only with required good-faith confirmation; read/update is admin-only.

## API Permissions

- Checkout creation and completion require authentication.
- Creation upload, likes, comments, and reports require authentication.
- Creation approval/rejection and copyright review require admin role.
- New APIs return `503` when Supabase is not configured.

## Launch Caveats

- Mock checkout is enabled in all environments by product decision and must be replaced or disabled before accepting real payments.
- Legal templates require legal review before production launch.
- External production services are not configured in this phase.
