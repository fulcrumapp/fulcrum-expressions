# Geometry expression parity

## Purpose

Preserve the GeoJSON, measurement, and spatial relationship results that existing expressions rely on when moving geometry calculations off CoffeeScript.

## ADDED Requirements

### Requirement: Constructors and shapes preserve GeoJSON and input effects
Geometry constructors and shape operations MUST match legacy GeoJSON, failure and empty-result behavior, and MUST preserve observable input changes and sharing.

#### Scenario: Construct and derive shapes
- **WHEN** expressions construct features or collections, buffer features, or compute a centroid or hull
- **THEN** their coordinates, properties, IDs, bounding boxes, and collection shape match legacy for the same inputs
- **AND** passing options, reusing a concavity options object, or modifying a shared result member has the same observable effects as legacy

#### Scenario: Shapes cannot be constructed
- **WHEN** coordinates, radius, feature inputs, or options are missing or invalid, or a shape is empty or degenerate
- **THEN** the expression returns the same value (including null or undefined) or error as legacy

### Requirement: Measurements and locations preserve units and results
Geometry measurements and computed locations MUST match legacy values, units, precision, result metadata and errors for the same inputs.

#### Scenario: Measure or locate on nonempty geometry
- **WHEN** an expression measures distance, area, bearing, or length, or locates a point along a line or nearest to a target
- **THEN** default and explicit units, initial or final bearing, and nearest or snapped-point metadata match legacy
- **AND** inputs and options have the same observable effects, including where a legacy wrapper ignores an extra argument

#### Scenario: Measurement inputs are empty or invalid
- **WHEN** an input is missing, invalid, empty, or degenerate, or a units option is unsupported
- **THEN** results or errors match legacy without substituting a default not used by legacy

### Requirement: Spatial predicates and joins preserve membership
Geometry predicates and joins MUST match legacy intersection, containment and tag results without changing which inputs are modified.

#### Scenario: Compare features on boundaries or in holes
- **WHEN** geometries touch at boundaries, are separated by a polygon hole, or have multiple parts
- **THEN** intersection, containment, tag values and tag precedence match legacy
- **AND** existing point properties and input collections are treated the same as in legacy

#### Scenario: Compare unsupported or empty geometry
- **WHEN** a spatial predicate or join receives unsupported, missing, or empty geometry
- **THEN** it returns the same result or error as legacy

### Requirement: Release requires checkpoint evidence and complete legacy fallback
Each geometry checkpoint MUST have passing migration gates and recorded Fulcrum comparisons against complete legacy before it advances to standard routing. Group 08 MUST pass its own Fulcrum checks before geometry migration advances beyond isolated preparation.

#### Scenario: Prerequisite or live evidence is missing
- **WHEN** Group 08 is unverified or a geometry checkpoint lacks conclusive Fulcrum evidence
- **THEN** the relevant expressions stay on legacy in standard routing
- **AND** the complete legacy channel remains independently available

#### Scenario: Compare the actual Fulcrum channels
- **WHEN** the prerequisite is met and an authorized Fulcrum environment can load the checkpoint and complete legacy
- **THEN** compare equivalent point, line, polygon, and empty-map calculations on both channels
- **AND** record the tested revision, package version, actual channel and results before advancing
