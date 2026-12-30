// Called through the runtime globals, as in legacy, so they follow routing and
// keep the runtime's calculation checks.
declare function CHOICEVALUES(value: unknown): unknown
declare function FIELDTYPE(dataName: unknown): unknown
declare function ON(name: unknown, ...args: unknown[]): unknown
declare function SETVALUE(dataName: unknown, value: unknown): unknown
declare function VALUE(dataName: unknown): unknown

interface FieldEffectCondition {
  field: string
  operator: string
  value: unknown
}

interface FieldEffectAction {
  type: string
  field: string
  value: unknown
}

interface FieldEffect {
  event: { name: string, field?: string }
  conditions: FieldEffectCondition[]
  actions: FieldEffectAction[]
}

const evaluateChoiceValueEquals = (choiceValues: unknown, matchValues: unknown) =>
  Array.isArray(choiceValues)
    && Array.isArray(matchValues)
    && choiceValues.length === matchValues.length
    && choiceValues.every((element) => matchValues.indexOf(element) >= 0)

const evaluateEquals = (field: string, value: unknown) => {
  switch (FIELDTYPE(field)) {
    case "ChoiceField":
    case "ClassificationField":
      return evaluateChoiceValueEquals(CHOICEVALUES(VALUE(field)), value)
    default:
      return VALUE(field) === value
  }
}

const evaluateCondition = ({ field, operator, value }: FieldEffectCondition) => {
  if (!field || !operator) { return false }
  return operator === "equals" ? evaluateEquals(field, value) : false
}

const performAction = (action: FieldEffectAction) => {
  if (action && action.type === "setvalue") {
    SETVALUE(action.field, action.value)
  }
}

const applyEffect = ({ actions, conditions }: FieldEffect) => {
  if (!Array.isArray(actions) || !Array.isArray(conditions)) { return }
  if (conditions.every(evaluateCondition)) { actions.forEach(performAction) }
}

const createApplyEffectCallback = (effect: FieldEffect) => {
  if (!effect || !effect.event || !effect.event.name) { return }
  if (effect.event.field) {
    return ON(effect.event.name, effect.event.field, () => applyEffect(effect))
  }
  return ON(effect.event.name, () => applyEffect(effect))
}

/**
 * Registers the form's field effects as event handlers.
 *
 * @param fieldEffects (Object, required): object with an `effects` array of events, conditions and actions
 */
export default function APPLYFIELDEFFECTS(fieldEffects: { effects: object[] }): void {
  if (!fieldEffects || !Array.isArray(fieldEffects.effects)) { return }

  const effects = fieldEffects.effects as FieldEffect[]
  const registrations: unknown[] = []

  // An indexed loop keeps legacy's handling of sparse lists.
  for (let index = 0, length = effects.length; index < length; index++) {
    registrations.push(createApplyEffectCallback(effects[index]))
  }

  // Scripts receive legacy's return value; the public type stays void.
  return registrations as any
}
