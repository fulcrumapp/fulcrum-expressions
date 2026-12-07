## Why

Move collection and statistics functions to TypeScript without changing
existing expressions. Proceed in three sequential checkpoints, each accepted
against legacy in Fulcrum before starting the next.

## What Changes

- First migrate ARRAY, COMPACT, COUNT, COUNTA, COUNTBLANK, FIRST, FLATTEN,
  GROUP, LAST, PLUCK, SORT, and UNIQUE.
- Then migrate AVERAGE, GCD, LCM, MAX, MAXA, MEDIAN, MIN, MINA, PRODUCT,
  SUM, and SUMSQ.
- Migrate FACT and FACTDOUBLE last, preserving the existing array-valued
  cache exports and their observable identity and lifecycle.
- At each checkpoint compare automated parity and a recalculated and reopened
  Fulcrum record with mixed or empty values against legacy. Record version,
  actual channel, values and observable changes before advancing.
- Keep the complete legacy runtime available and unverified functions on
  legacy.

## Capabilities

### New Capabilities

- `collections-statistics-migration`: Legacy parity and acceptance gates for
  the scoped collection, statistics and factorial functions.

### Modified Capabilities

None.

## Impact

The hybrid override registry, strict TypeScript dependency closure and parity
tests may change as checkpoints are accepted. Group 02 application acceptance
remains unverified. The user authorized starting only the test-only collections
checkpoint before that acceptance; statistics and factorials remain blocked
until collections application acceptance. Deployment, runtime selection and
feature flag changes require separate authorization.
