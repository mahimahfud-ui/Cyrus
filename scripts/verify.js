#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const mode = process.argv[2];
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const testsDir = path.join(root, "tests");

function filesUnder(directory, predicate) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(fullPath, predicate);
    return entry.isFile() && predicate(entry.name) ? [fullPath] : [];
  });
}

function run(args) {
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: "inherit"
  });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (mode === "check") {
  const serverFile = path.join(root, "server.js");
  const sourceFiles = [
    serverFile,
    ...filesUnder(publicDir, (name) => name.endsWith(".js"))
  ];
  if (!fs.existsSync(serverFile)) {
    console.error("Missing server.js");
    process.exit(1);
  }
  for (const file of sourceFiles) {
    console.log("Checking " + path.relative(root, file));
    run(["--check", file]);
  }
} else if (mode === "test") {
  // Only cyrus-* suites target the deployed Cyrus app. Other tests/ files
  // belong to the legacy MahiCloud implementation kept in this repository.
  const testFiles = filesUnder(testsDir, (name) =>
    name.startsWith("cyrus-") && name.endsWith(".test.cjs")
  );
  if (testFiles.length === 0) {
    console.error("No Cyrus test files found (expected tests/cyrus-*.test.cjs).");
    process.exit(1);
  }
  console.log("Running " + testFiles.length + " Cyrus test files.");
  run(["--test", ...testFiles.map((file) => path.relative(root, file))]);
} else {
  console.error("Usage: node scripts/verify.js <check|test>");
  process.exit(2);
}
