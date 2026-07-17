# Privacy model

Townstar Console is local-only.

- Town screenshots remain local.
- Town layouts remain local.
- Save files remain local.
- Rules and calculations remain local.
- Scenario history remains local.
- Recommendations remain local.
- No telemetry is permitted.
- No analytics is permitted.
- No cloud AI dependency is permitted.
- No account is required.
- No hosted database is permitted.
- No automatic upload or synchronization is permitted.
- Data may leave the machine only through an explicit, user-controlled export.

Browser localStorage is used for the versioned local save. JSON export creates a local download only after a direct user action. JSON import reads only the file the user selects. The application contains no network client, authentication flow, remote API, or background sync.
