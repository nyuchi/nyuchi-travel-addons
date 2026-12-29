/** Run the real PHP-generated WP Consent API bridge in a cached-page sandbox. */
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const script = fs.readFileSync(process.argv[2], "utf8");
const ts = Math.floor(Date.now() / 1000);
function run(choice, existing = { statistics: "allow", marketing: "allow" }) {
  const cookie = choice ? "wta_consent=" + encodeURIComponent(JSON.stringify(choice)) : "";
  const sandbox = { document: { cookie } };
  sandbox.window = sandbox;

  // A missing API must not throw or hold up the banner.
  vm.runInNewContext(script, sandbox);
  sandbox.wp_set_consent = (category, value) => {
    existing[category] = value;
  };
  vm.runInNewContext(script, sandbox);
  return existing;
}
assert.deepEqual(run(null), { statistics: "deny", marketing: "deny" });
assert.deepEqual(run({ version: "1", ts, analytics: true, marketing: false }), {
  statistics: "allow",
  marketing: "deny",
});
assert.deepEqual(run({ version: "1", ts, analytics: false, marketing: true }), {
  statistics: "deny",
  marketing: "allow",
});
assert.deepEqual(run({ version: "1", ts, analytics: false, marketing: false }), {
  statistics: "deny",
  marketing: "deny",
});
assert.deepEqual(run({ version: "1", ts: 1, analytics: true, marketing: true }), {
  statistics: "deny",
  marketing: "deny",
});
console.log("WP Consent API bridge: ok");
