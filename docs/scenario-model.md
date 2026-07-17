# Scenario model

## Authoritative current town

The current-town state is the sole authoritative representation. Selection, zoom, and pan are view state and never alter it. No optimizer, scenario, or recommendation may silently mutate it.

## Scenario snapshots

A scenario will eventually begin from an explicit immutable snapshot of a known authoritative town revision. Its derived town state will be copied and evolved independently. The scaffold records the scenario ID, name, status, base town revision, actions, and timestamps; snapshot execution is deferred.

## Scenario actions

Scenario actions use the same deterministic action contracts as editor operations: setting terrain and eventually placing, removing, or moving buildings. Scenario actions must validate against the scenario's own derived state. A reset-town editor operation is not a scenario action.

## Scenario comparison

Comparison will evaluate two or more scenario states against verified effects and user-selected goals. The current comparison function returns an explicit `not-implemented` result and no fabricated conclusions.

## Promotion and approval

Applying a scenario result to the authoritative current town will require explicit user review and approval. Merely selecting, calculating, comparing, or stepping through a scenario must never change the authoritative town.
