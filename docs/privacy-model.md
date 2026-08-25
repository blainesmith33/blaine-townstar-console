# Privacy model

Townstar Console is local-only.

- Town layouts, metadata, saves, rules, calculations, scenarios, and history remain local.
- Reference screenshots selected through the browser remain in component memory for the current browser session.
- No telemetry, analytics, authentication, hosted database, cloud AI, automatic upload, or synchronization is permitted.
- Data leaves the machine only through an explicit, user-controlled JSON export and whatever the user chooses to do with that file afterward.

## Persistence boundaries

Browser localStorage stores only validated schema-version-2 town JSON. Export creates a local JSON download after direct user action. Import reads only the JSON file the user selects.

The capture guide stores version-1 UI progress separately under `blaine-townstar-console:capture-guide:v1`. That record contains guide status, current step, and completion markers—not town data, image data, or game data. It is excluded from town exports and undo/redo history.

Map-view preference and isometric camera rotation use a second interface-only record, `blaine-townstar-console:interface:v1`. It contains no town coordinates or image data and is excluded from authoritative JSON. Pan, zoom, hover, help visibility, and placement previews remain transient memory state.

Reference screenshots are intentionally outside `TownState`. The reference panel creates browser object URLs for selected image files, displays them locally, and revokes each URL when its image is removed or when the panel component unmounts. It does not copy image bytes into localStorage, town JSON, application source, or any remote service.

The guide may display the in-memory number of selected references, but neither the count nor the files are persisted as authoritative town data. Closing or restarting the guide does not affect the reference session; reloading the browser clears the references by design.

The application contains no network client, remote API, background sync, computer vision, screenshot recognition, or upload workflow.

The isometric scene uses only repository-native SVG geometry and CSS. It does not download or embed external art and contains no copied, extracted, traced, or reproduced Townstar assets.

## Capture discipline

Optional inventory fields remain blank until the user enters observed values. The application does not infer inventory, orientation, buildings, map features, or mechanics from screenshots. North defaults to unassigned. Manual labels and annotations describe evidence without creating game-rule claims.

Private town exports and screenshots must remain in ignored private-data locations when stored inside the project tree. The Git exclusions established for private data remain in force.
