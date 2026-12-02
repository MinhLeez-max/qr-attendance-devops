
module.exports = {
  testEnvironment: "node",

  roots: [
    "<rootDir>/tests/integration"
  ],

  testMatch: [
    "**/*.test.js"
  ],

  setupFiles: [
    "<rootDir>/tests/integration/setup-env.js"
  ],

  clearMocks: true,

  restoreMocks: true,

  testTimeout: 30000,

  reporters: [
    "default",
    ["jest-junit", {
      outputDirectory: "<rootDir>/test-results",
      outputName: "integration.xml"
    }]
  ],

  verbose: true
};
