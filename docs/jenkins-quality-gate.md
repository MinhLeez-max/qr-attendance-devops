# Jenkins Quality Gate Integration

## 1. Purpose

This document describes how the existing Quality Gate will be integrated into the Jenkins CI/CD Pipeline.

## 2. Pipeline Requirements

The Jenkins agent must provide:

- Git
- Node.js and npm
- Docker Engine
- Docker Compose V2
- Bash
- Permission to execute Docker commands

The agent must use compatible Node.js and npm versions.

## 3. Declarative Pipeline Example

The following example is a preliminary design. It will be implemented and validated during the Jenkins deployment lesson.

```groovy
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(
            logRotator(
                numToKeepStr: '20',
                artifactNumToKeepStr: '10'
            )
        )
    }

    environment {
        CI = 'true'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Environment Check') {
            steps {
                sh '''
                    node --version
                    npm --version
                    git --version
                    docker --version
                    docker compose version
                    docker info
                '''
            }
        }

        stage('Install Dependencies') {
            steps {
                sh '''
                    npm ci --prefix backend
                    npm ci --prefix qr-service
                    npm ci --prefix frontend
                '''
            }
        }

        stage('Generate Prisma Client') {
            steps {
                dir('backend') {
                    sh 'npx prisma generate'
                }
            }
        }

        stage('Quality Gate') {
            steps {
                sh 'bash scripts/run-quality-gate.sh'
            }

            post {
                always {
                    archiveArtifacts(
                        artifacts: '**/coverage/lcov.info, **/coverage/coverage-summary.json, reports/quality/*',
                        allowEmptyArchive: true,
                        fingerprint: true
                    )
                }
            }
        }

        stage('Docker Build') {
            steps {
                echo 'Docker build will be implemented later.'
            }
        }
    }

    post {
        success {
            echo 'Pipeline completed successfully.'
        }

        failure {
            echo 'Pipeline failed. Review the console output.'
        }

        always {
            echo 'Pipeline execution finished.'
        }
    }
}
```

## 4. Failure Handling

The Quality Gate returns a non-zero exit code when a mandatory check fails.

Jenkins marks the stage as failed and prevents subsequent stages from running.

## 5. Archived Artifacts

The pipeline archives:

- LCOV coverage reports
- Coverage summary JSON files
- Consolidated JSON coverage report
- Consolidated Markdown coverage report

## 6. Planned Improvements

- JUnit XML test reports
- GitHub webhook integration
- Multibranch Pipeline
- Docker image builds
- Gitleaks secret scanning
- Trivy vulnerability scanning
- Container registry integration
- Kubernetes staging deployment
- Manual production approval
- Production deployment

## 7. Concurrency Policy

The current integration test environment uses a fixed Docker Compose project name and PostgreSQL port 5433.

Concurrent executions on the same Docker host must be prevented until isolated per-build environments are implemented.

## 8. Current Status

This pipeline is a design example.

Actual Jenkins execution and deployment will be validated in a later lesson.