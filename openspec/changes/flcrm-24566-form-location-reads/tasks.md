# Tasks

## 1. Form and field reads

- [x] 1.1 Add an isolated form/field/media candidate for DATANAMES, DESCRIPTION,
  FIELD, FIELDNAMES, FIELDS, FIELDTYPE, FORM, ISLANDSCAPE, ISPORTRAIT, LABEL,
  and VALUE; compare known, unknown, hidden, nested, and missing media inputs
  with complete legacy through expression evaluation.
- [x] 1.2 Add the form/field candidate to the migration gates without adding it
  to standard hybrid overrides; run `yarn test:migration-gates` and verify the
  complete legacy bundle remains available.

## 2. Choice and repeatable reads

- [x] 2.1 Add an isolated choice/repeatable candidate for CHOICEVALUE,
  CHOICEVALUES, HASOTHER, ISSELECTED, OTHER, REPEATABLESUM, and
  REPEATABLEVALUES; compare Other, empty, nested, numeric, and missing values
  with complete legacy through expression evaluation.
- [x] 2.2 Add the choice/repeatable candidate to the migration gates without
  adding it to standard hybrid overrides; run `yarn test:migration-gates` and
  verify the complete legacy bundle remains available.

## 3. Record and device location

- [x] 3.1 Add an isolated location candidate for CURRENTLOCATION, GEOMETRY,
  LATITUDE, and LONGITUDE; compare distinct present values, absent values, and
  context replacement with complete legacy through expression evaluation.
- [x] 3.2 Add the location candidate to the migration gates without adding it
  to standard hybrid overrides; run `yarn test:migration-gates` and verify the
  complete legacy bundle remains available.

## 4. Fulcrum acceptance gate

- [ ] 4.1 After Group 07 Fulcrum acceptance is recorded, compare each checkpoint
  with complete legacy on authorized web and mobile Fulcrum during load and
  edit; record actual version, channel, inputs and outputs/errors, and wait for
  acceptance before advancing.
- [x] 4.2 Keep every checkpoint that lacks predecessor acceptance or its own
  passing gates and Fulcrum results on legacy; verify no candidate is in the
  standard hybrid override registry.
