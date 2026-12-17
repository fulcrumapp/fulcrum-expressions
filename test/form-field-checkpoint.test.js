"use strict";

const assert = require("assert");
const { attachProxy, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const { form: baseForm, values: baseValues } = require("./variables.json");

function field(type, key, dataName, label, extra = {}) {
  return {
    type, key, data_name: dataName, label, description: `${label} description`,
    hidden: false, disabled: false, required: false, ...extra,
  };
}

const mediaValues = {
  photo: [{ photo_id: "photo-1", caption: "portrait", width: 100, height: 200 }],
  video: [{ video_id: "video-1", caption: "landscape", width: 200, height: 100, orientation: 90 }],
  audio: [{ audio_id: "audio-1", caption: "audio" }],
  signature: { signature_id: "signature-1", timestamp: "2025-01-01T00:00:00Z" },
  sketch: [{ sketch_id: "sketch-1" }],
  attachment: [{ attachment_id: "attachment-1" }],
};

const extraFields = [
  field("TextField", "hidden-key", "hidden_note", "Hidden note", { hidden: true }),
  field("PhotoField", "photo-key", "photo", "Photo"),
  field("VideoField", "video-key", "video", "Video"),
  field("AudioField", "audio-key", "audio", "Audio"),
  field("SignatureField", "signature-key", "signature", "Signature"),
  field("SketchField", "sketch-key", "sketch", "Sketch"),
  field("AttachmentField", "attachment-key", "attachment", "Attachment"),
];

const form = { ...baseForm, elements: [...baseForm.elements, ...extraFields] };
const values = {
  ...baseValues.form_values,
  "hidden-key": "hidden value",
  ...Object.fromEntries(extraFields.slice(1).map(({ key, data_name }) => [key, mediaValues[data_name]])),
};

const expressions = [
  "DATANAMES()", "DATANAMES('Repeatable')", "DATANAMES('SketchField')",
  "DATANAMES('NotAFieldType')", "DESCRIPTION('name')", "DESCRIPTION('hidden_note')",
  "DESCRIPTION('missing')", "FIELD('hidden_note')", "FIELD('missing')",
  "FIELDNAMES('items')", "FIELDNAMES('items', {repeatables: false})",
  "FIELDNAMES('missing')", "FIELDS('items')", "FIELDS('items', {sections: false})",
  "FIELDS('missing')", "FIELDTYPE('photo')", "FIELDTYPE('missing')", "FORM().description",
  "LABEL('hidden_note')", "LABEL('missing')", "VALUE('hidden_note')",
  "VALUE('photo')", "VALUE('video')", "VALUE('audio')", "VALUE('signature')",
  "VALUE('sketch')", "VALUE('attachment')", "ISPORTRAIT(VALUE('photo')[0])",
  "ISLANDSCAPE(VALUE('video')[0])", "ISPORTRAIT({width: 100})",
  "ISLANDSCAPE({height: 100})", "ISPORTRAIT(null)", "ISLANDSCAPE(null)",
];

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({
    name: "expressions",
    expressions: expressions.map((expression, index) => ({
      key: String(index), dataName: `candidate_${index}`, expression,
    })),
  });
  proxy.send({ name: "prepare", form: JSON.parse(JSON.stringify(form)) });
  proxy.send({ name: "values", values, customVariables: {} });
  return {
    results: proxy.send({ name: "evaluate" }).results.map((result) => normalize(result)),
    form: normalize(scope.FORM()),
  }
}

withContextCheckpoint("form-field", "formFieldCheckpoint", ({ candidate, legacy }) => {
  const names = Object.keys(candidate.__candidate).sort();
  assert.deepStrictEqual(names, [
    "DATANAMES", "DESCRIPTION", "FIELD", "FIELDNAMES", "FIELDS", "FIELDTYPE",
    "FORM", "ISLANDSCAPE", "ISPORTRAIT", "LABEL", "VALUE",
  ]);
  for (const name of names) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name} candidate installed`);
  }

  const expected = observe(legacy);
  const actual = observe(candidate);
  assert.deepStrictEqual(actual, expected, "form, field, media, and orientation results match complete legacy");
  assert.ok(expected.results[0].value.includes("hidden_note"), "hidden fields remain readable");
  assert.strictEqual(expected.results[3].value, "", "unknown field types return no names");
  assert.strictEqual(expected.results[10].value, "cost, choice_value, child_items");
  assert.strictEqual(expected.results[27].value, true, "photo media dimensions are readable");
  assert.strictEqual(expected.results[28].value, false, "video rotation is readable");
  console.log(`Form/field parity passed: ${expressions.length} expressions compared with complete legacy.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
