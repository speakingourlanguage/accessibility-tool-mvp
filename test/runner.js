const fs = require("fs");
const path = require("path");

// Simple test framework for Node v12 compatibility
class SimpleTest {
  constructor() {
    this.tests = [];
    this.currentSuite = null;
  }

  describe(name, fn) {
    this.currentSuite = name;
    console.log(`\n📋 ${name}`);
    fn();
    this.currentSuite = null;
  }

  it(name, fn) {
    const test = {
      suite: this.currentSuite,
      name,
      fn,
    };
    this.tests.push(test);
  }

  async run() {
    let passed = 0;
    let failed = 0;

    for (const test of this.tests) {
      try {
        await test.fn();
        console.log(`  ✅ ${test.name}`);
        passed++;
      } catch (error) {
        console.log(`  ❌ ${test.name}`);
        console.log(`     ${error.message}`);
        failed++;
      }
    }

    console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);

    if (failed > 0) {
      process.exit(1);
    }
  }
}

// Simple assertion library
const assert = {
  strictEqual(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(message || `Expected ${expected}, got ${actual}`);
    }
  },

  ok(value, message) {
    if (!value) {
      throw new Error(message || `Expected truthy value, got ${value}`);
    }
  },
};

// Global test functions
const test = new SimpleTest();
global.describe = test.describe.bind(test);
global.it = test.it.bind(test);
global.assert = assert;

// Run tests
async function runTests() {
  console.log("🚀 Running Accessibility Tool Tests\n");

  try {
    // Load test files
    require("./accessibility.test.js");
    require("./proxy.test.js");

    // Run all tests
    await test.run();

    console.log("\n🎉 All tests completed!");
  } catch (error) {
    console.error("Test runner error:", error);
    process.exit(1);
  }
}

runTests();
