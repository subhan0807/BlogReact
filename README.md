# Marginal — Three-Tier Blog Application on Amazon EKS

A three-tier blog application built with **React (Vite)**, **Node.js/Express**, and **MySQL**. This repository contains the application source, Dockerfiles, Kubernetes manifests, Jenkins pipeline, and project evidence.

## Project architecture

```text
Browser
  |
  v
Frontend (React served by Nginx)
  |
  v
Backend API (Node.js / Express)
  |
  v
MySQL database (persistent EBS-backed volume)

CI pipeline:
GitHub source
  -> Jenkins checkout
  -> Backend tests + frontend production build
  -> SonarQube analysis + quality gate
  -> Docker image build
  -> Trivy HIGH/CRITICAL vulnerability scan
  -> Push versioned frontend and backend images to Nexus

Deployment and runtime validation were carried out on Amazon EKS using the
Kubernetes manifests and commands documented below. EKS deployment is not
currently an automated stage in the committed Jenkinsfile.
```

## Technology used

| Area | Technology |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Node.js, Express |
| Database | MySQL |
| Containerization | Docker |
| CI pipeline | Jenkins |
| Code quality | SonarQube and Quality Gate |
| Image security | Trivy |
| Image registry | Nexus Docker hosted registry |
| Orchestration | Amazon EKS, Kubernetes |
| Persistent storage | Kubernetes PVC with AWS EBS gp3 |
| Monitoring | Prometheus and Grafana |

## Jenkins pipeline (as implemented)

The root `Jenkinsfile` contains these stages:

1. Checkout source from the configured SCM.
2. Install backend dependencies and run backend tests; install frontend dependencies and create the production build.
3. Run SonarQube analysis.
4. Wait for the SonarQube Quality Gate.
5. Build backend and frontend Docker images using the Jenkins build number as the tag.
6. Scan both images with Trivy; the pipeline is configured to fail for HIGH and CRITICAL findings.
7. Authenticate to Nexus using the Jenkins credential ID `nexus-docker-creds`, then push both images.

The pipeline uses `NEXUS_REGISTRY` set to `localhost:8082`, matching the Jenkins/Nexus host arrangement used for the project. Do not place registry passwords or other secrets in this repository.

**Important scope note:** The current Jenkinsfile ends after pushing images to Nexus. It does not run `kubectl`, update kubeconfig, deploy to EKS, or perform rollout/smoke tests. Those EKS deployment and validation activities were performed separately and are evidenced in the project screenshots. This README intentionally does not claim an automated Jenkins-to-EKS deployment.

## EKS deployment environment used

- AWS Region: `ap-south-1`
- EKS cluster: `project04-blog-eks`
- Application namespace: `blogapp`
- Monitoring namespace: `monitoring`
- Worker node group: `blog-workers`
- MySQL persistent volume claim: 5 GiB gp3

The project was deployed and validated while the AWS environment was active. The chargeable project resources were subsequently cleaned up. Therefore, the cluster and public application endpoint are not expected to be available now.

## Repository layout

```text
frontend/                 React application and frontend Dockerfile
backend/                  Express API and backend Dockerfile
database/                 Database initialization assets
k8s/                      Kubernetes deployment/service manifests
Evidence/                 Screenshots captured during project execution
Jenkinsfile               Jenkins CI pipeline
sonar-project.properties  SonarQube project configuration
docker-compose.yml        Local development configuration
docs/                     Project implementation and evidence notes
```

## Evidence

See [Evidence](Evidence/) for screenshots committed to this repository. The evidence covers the application and project tooling. The separate project submission package contains the consolidated report and screenshot archive.

See [Project 04 implementation notes](docs/PROJECT-04-IMPLEMENTATION.md) for the workflow, deployment boundary, validation record, and cleanup note.

## Security note

Kubernetes configuration files may contain example or placeholder values. Replace placeholders through a secure deployment process. Never commit live database passwords, JWT secrets, registry credentials, access keys, or kubeconfig files. Use Jenkins credentials or an appropriate secrets manager for real deployments.

## Local development

Use the commands and environment variables documented in the backend/frontend project files and `docker-compose.yml`. Do not reuse sample credentials in a public or production environment.
