
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../..");

const REPORT_DIR = path.join(
  ROOT,
  "reports",
  "quality"
);

const SERVICES = [
  "backend",
  "qr-service",
  "frontend"
];

const METRICS = [
  "statements",
  "branches",
  "functions",
  "lines"
];

function readJSON(filePath) {
  return JSON.parse(
    fs.readFileSync(filePath, "utf8")
  );
}

function validatePercentage(value, label) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 100
  ) {
    throw new Error(
      `Invalid percentage: ${label}`
    );
  }

  return value;
}

function evaluateService(service, thresholds) {
  const coverageFile = path.join(
    ROOT,
    service,
    "coverage",
    "coverage-summary.json"
  );

  if (!fs.existsSync(coverageFile)) {
    return {
      service,
      passed: false,
      error: "Coverage report not found",
      metrics: []
    };
  }

  try {
    const coverage = readJSON(coverageFile);

    if (!coverage.total) {
      throw new Error(
        "Coverage total is missing"
      );
    }

    const metrics = METRICS.map((metric) => {
      const data = coverage.total[metric];

      if (
        !data ||
        !Number.isFinite(data.total) ||
        data.total <= 0
      ) {
        throw new Error(
          `Missing coverage data: ${metric}`
        );
      }

      const actual = validatePercentage(
        data.pct,
        `${service}.${metric}.actual`
      );

      const required = validatePercentage(
        thresholds?.[metric],
        `${service}.${metric}.threshold`
      );

      return {
        metric,
        actual,
        required,
        passed: actual >= required
      };
    });

    return {
      service,
      passed: metrics.every(
        (item) => item.passed
      ),
      metrics
    };
  } catch (error) {
    return {
      service,
      passed: false,
      error: error.message,
      metrics: []
    };
  }
}

function createMarkdown(report) {
  const lines = [
    "# Code Coverage Report",
    "",
    `Generated: ${report.generatedAt}`,
    "",
    `Overall status: ${report.passed ? "PASS" : "FAIL"}`,
    ""
  ];

  for (const service of report.services) {
    lines.push(
      `## ${service.service}`,
      "",
      `Status: ${service.passed ? "PASS" : "FAIL"}`,
      ""
    );

    if (service.error) {
      lines.push(
        `Error: ${service.error}`,
        ""
      );

      continue;
    }

    lines.push(
      "| Metric | Actual | Required | Status |",
      "|---|---:|---:|---|"
    );

    for (const metric of service.metrics) {
      lines.push(
        `| ${metric.metric} | ${metric.actual}% | ${metric.required}% | ${metric.passed ? "PASS" : "FAIL"} |`
      );
    }

    lines.push("");
  }

  return lines.join("\n");
}

function main() {
  const thresholds = readJSON(
    path.join(
      __dirname,
      "coverage-thresholds.json"
    )
  );

  const services = SERVICES.map(
    (service) =>
      evaluateService(
        service,
        thresholds[service]
      )
  );

  const report = {
    generatedAt: new Date().toISOString(),
    passed: services.every(
      (service) => service.passed
    ),
    services
  };

  console.log("\nCODE COVERAGE QUALITY GATE\n");

  for (const service of services) {
    console.log(
      `\n${service.service.toUpperCase()}`
    );

    if (service.error) {
      console.error(service.error);
      continue;
    }

    console.table(
      service.metrics.map((metric) => ({
        Metric: metric.metric,
        Actual: `${metric.actual}%`,
        Required: `${metric.required}%`,
        Status: metric.passed
          ? "PASS"
          : "FAIL"
      }))
    );
  }

  fs.mkdirSync(REPORT_DIR, {
    recursive: true
  });

  fs.writeFileSync(
    path.join(
      REPORT_DIR,
      "coverage-report.json"
    ),
    JSON.stringify(report, null, 2),
    "utf8"
  );

  fs.writeFileSync(
    path.join(
      REPORT_DIR,
      "coverage-report.md"
    ),
    createMarkdown(report),
    "utf8"
  );

  console.log(
    `\nCoverage Gate: ${report.passed ? "PASS" : "FAIL"}`
  );

  process.exitCode = report.passed ? 0 : 1;
}

try {
  main();
} catch (error) {
  console.error(
    "Coverage check failed:",
    error.message
  );

  process.exitCode = 1;
}
