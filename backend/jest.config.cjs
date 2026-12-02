
module.exports = {
  testEnvironment: "node",

roots: [
  "<rootDir>/tests/unit",
  "<rootDir>/tests/api"
],

  testMatch: [
    "**/*.test.js"
  ],

  setupFiles: [
    "<rootDir>/tests/setup.js"
  ],

  clearMocks: true,

  restoreMocks: true,

  testTimeout: 10000,

  reporters: [
    "default",
    ["jest-junit", {
      outputDirectory: "<rootDir>/test-results",
      outputName: "unit-api.xml"
    }]
  ],

  collectCoverageFrom: [
    "src/**/*.js",
    "!src/server.js"
  ],

  coverageDirectory: "coverage",

  coverageReporters: [
    "text",
    "html",
    "lcov",
    "json-summary"
  ],

  verbose: true
};
