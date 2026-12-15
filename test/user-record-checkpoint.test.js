"use strict";

const assert = require("assert");
const { attachProxy, snapshot, withContextCheckpoint } = require("./context-checkpoint-runtime");
const { normalize } = require("./contract-runner");
const { form, values } = require("./variables.json");

const names = [
  "EMAIL", "ISNEW", "ISROLE", "ISUPDATE", "MODE", "PROJECTID", "PROJECTNAME",
  "RECORDID", "REPEATABLEID", "REPEATABLENUMBER", "ROLE", "STATUS", "STATUSLABEL", "USERFULLNAME",
];
const featureKeys = [
  "userEmail", "userFullName", "userRoleName", "recordID", "recordStatus",
  "recordProject", "recordProjectName", "repeatable", "featureID", "featureIndex", "featureIsNew",
];
const expressions = Object.fromEntries(names.map((name) => [name, `${name}()`]));
Object.assign(expressions, {
  nestedRole: "ISROLE(['Missing', ['Owner']], 'Member')",
  wrongCaseRole: "ISROLE('owner', 'member')",
  emptyRole: "ISROLE('')",
});

const record = values.form_values;
const parent = record["1337"][0];
const child = parent.form_values["1347"][1];
const grandchild = child.form_values["1492"][0];
const organizationA = {
  userEmail: "a@example.test", userFullName: "User A", userRoleName: "Owner",
  recordID: "record-a", recordProject: "project-a", recordProjectName: "Project A", recordStatus: "approved",
};
const organizationB = {
  userEmail: "b@example.test", userFullName: "User B", userRoleName: "Member",
  recordID: "record-b", recordStatus: "approved",
};
const orgBForm = {
  ...form,
  status_field: {
    ...form.status_field,
    choices: [{ value: "approved", label: "Cleared" }, { value: "pending", label: null }],
  },
};

const contexts = [
  {
    name: "new root record before SETMODE", form, values: {},
    feature: { userRoleName: "Owner", featureIsNew: true },
    expected: { MODE: null, ISNEW: true, ISUPDATE: false, RECORDID: null, REPEATABLENUMBER: null },
  },
  {
    name: "existing root record", mode: "view", values: record, feature: { ...organizationA, featureIsNew: false },
    expected: {
      EMAIL: "a@example.test", USERFULLNAME: "User A", MODE: "view", ISNEW: false, ISUPDATE: true,
      ROLE: "Owner", ISROLE: false, nestedRole: true, wrongCaseRole: false,
      RECORDID: "record-a", PROJECTID: "project-a", PROJECTNAME: "Project A", STATUS: "approved", STATUSLABEL: "Approved",
    },
  },
  {
    name: "new nested child", mode: "edit", values: child.form_values,
    feature: { ...organizationA, repeatable: "1347", featureID: child.id, featureIndex: 1, featureIsNew: true },
    expected: { MODE: "edit", ISNEW: true, ISUPDATE: false, REPEATABLEID: "1b", REPEATABLENUMBER: 2, RECORDID: "record-a" },
  },
  {
    name: "existing grandchild in view mode", mode: "view", values: grandchild.form_values,
    feature: { ...organizationA, repeatable: "1492", featureID: grandchild.id, featureIndex: 0, featureIsNew: false },
    expected: { MODE: "view", ISNEW: false, ISUPDATE: true, REPEATABLEID: "1ba", REPEATABLENUMBER: 1 },
  },
  {
    name: "organization switch with same status value and different label", form: orgBForm,
    mode: "edit", values: record, feature: { ...organizationB, featureIsNew: false },
    expected: {
      EMAIL: "b@example.test", USERFULLNAME: "User B", ROLE: "Member", nestedRole: true, wrongCaseRole: false,
      RECORDID: "record-b", PROJECTID: null, PROJECTNAME: null, REPEATABLEID: null, REPEATABLENUMBER: null,
      STATUS: "approved", STATUSLABEL: "Cleared",
    },
  },
  {
    name: "status value with an explicitly null label", mode: "view", values: record,
    feature: { ...organizationB, recordStatus: "pending" },
    expected: { RECORDID: "record-b", STATUS: "pending", STATUSLABEL: null },
  },
  {
    name: "reopen with explicitly absent context values", mode: "view", values: record,
    feature: { recordID: "record-b", featureIsNew: false },
    expected: {
      MODE: "view", RECORDID: "record-b", EMAIL: null, USERFULLNAME: null, ROLE: null,
      nestedRole: false, PROJECTID: null, STATUS: null, STATUSLABEL: null, REPEATABLENUMBER: null,
    },
  },
  {
    name: "empty strings and non-boolean new flag", mode: "", values: {},
    feature: {
      userEmail: "", userFullName: "", userRoleName: "", recordID: "", featureID: "",
      recordProject: "", recordProjectName: "", recordStatus: "", featureIsNew: 1,
    },
    expected: {
      MODE: "", EMAIL: "", USERFULLNAME: "", ROLE: "", emptyRole: true, RECORDID: "", REPEATABLEID: "",
      PROJECTID: "", PROJECTNAME: "", STATUS: "", STATUSLABEL: null, ISNEW: false, ISUPDATE: true,
    },
  },
  {
    name: "reopen original record with a missing status label", form, mode: "view", values: record,
    feature: { ...organizationA, recordStatus: "unmapped", featureIsNew: false },
    expected: { EMAIL: "a@example.test", RECORDID: "record-a", STATUS: "unmapped", STATUSLABEL: null },
  },
];

function observe(scope) {
  const proxy = attachProxy(scope);
  proxy.send({
    name: "expressions",
    expressions: Object.entries(expressions).map(([key, expression]) => ({ key, dataName: `candidate_${key}`, expression })),
  });
  return contexts.map((context) => {
    if (context.mode !== undefined) scope.SETMODE(context.mode);
    proxy.send({
      name: "values", values: context.values,
      featureVariables: snapshot(featureKeys, context.feature), customVariables: {},
    });
    if (context.form) proxy.send({ name: "prepare", form: context.form });
    const results = proxy.send({ name: "evaluate" }).results;
    for (const result of results) assert.strictEqual(result.error, null, `${context.name}: ${result.key}`);
    const observed = Object.fromEntries(results.map(({ key, value }) => [key, value]));
    for (const [key, value] of Object.entries(context.expected)) {
      assert.strictEqual(observed[key], value, `${context.name}: ${key}`);
    }
    return {
      observed,
      raw: normalize([scope.MODE(), scope.EMAIL(), scope.STATUSLABEL(), scope.REPEATABLENUMBER()]),
    };
  });
}

withContextCheckpoint("user-record", "userRecordCheckpoint", ({ candidate, legacy }) => {
  assert.deepStrictEqual(Object.keys(candidate.__candidate).sort(), [...names].sort());
  for (const name of names) {
    assert.strictEqual(candidate.$$runtime.functions[name], candidate.__candidate[name], `${name} candidate installed`);
  }
  assert.strictEqual(candidate.MODE(), null, "MODE has the legacy initial value");
  assert.deepStrictEqual(observe(candidate), observe(legacy), "candidate matches complete legacy");
  console.log(`User/record parity passed: ${contexts.length} sequential contexts and ${Object.keys(expressions).length} evaluated expressions per context.`);
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
