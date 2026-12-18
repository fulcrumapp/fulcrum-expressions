# Proposal

## Why

Geometry expressions drive Fulcrum maps, measurements and spatial decisions. [FLCRM-24563](https://fulcrumapp.atlassian.net/browse/FLCRM-24563) moves 18 placeholder expressions to TypeScript without changing those results or their legacy fallback.

## What Changes

- Prepare and compare three isolated checkpoints: constructors and shapes, measurements and locations, and spatial predicates and joins.
- Keep the installed and locked Turf 6.5.0 modules and preserve legacy inputs, GeoJSON results, errors, options and input effects.
- Keep the standard release on legacy for these functions until Group 08 passes its Fulcrum checks and the geometry checkpoints pass their own live comparisons. Local preparation does not advance either group.

## Capabilities

### New Capabilities

- `geometry-expression-parity`: Defines parity for geometry constructors, measurements and spatial relationships, and the evidence needed to activate them.

### Modified Capabilities

None.

## Impact

The 18 geometry calculation expressions and their checkpoint gates. Record/device location reads, `SETGEOMETRY`, the complete CoffeeScript runtime, dependency versions and production routing remain unchanged.
