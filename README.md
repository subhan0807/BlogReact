
# Marginal — Three-Tier Blog Application on Amazon EKS

A production-style three-tier blog application built with **React**, **Node.js/Express**, and **MySQL**. This project demonstrates containerization, CI/CD tooling, code-quality analysis, container security scanning, artifact storage, Kubernetes deployment, and monitoring.

> **Project status:** The application and deployment were validated during the project. The AWS infrastructure has since been deleted to avoid ongoing charges. The screenshots in `Evidence/` preserve the recorded validation results. The application and cloud endpoints are not currently hosted.

## 1. Architecture

```text
                 User / Browser
                       |
                       v
              React Frontend (Nginx)
                       |
                       v
              Node.js / Express API
                       |
                       v
                   MySQL DB

CI/CD and DevOps Toolchain:

GitHub → Jenkins → Build and Test
                  → SonarQube Analysis
                  → Quality Gate
                  → Docker Build
                  → Trivy Image Scan
                  → Push Images to Nexus

Deployment and Operations:

Amazon EKS → Frontend / Backend / MySQL
           → Persistent Storage for MySQL
           → Prometheus and Grafana Monitoring
```

## 2. Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Containerization | Docker, Docker Compose |
| CI/CD | Jenkins, GitHub |
| Code Quality | SonarQube |
| Security Scanning | Trivy |
| Artifact / Image Registry | Nexus Repository |
| Container Orchestration | Kubernetes, Amazon EKS |
| Storage | Kubernetes Persistent Volume Claims, AWS EBS |
| Monitoring | Prometheus, Grafana |
| Cloud | AWS |

## 3. Repository Structure

```text
BlogReact/
├── backend/                 # Express API, tests and Dockerfile
├── frontend/                # React application and Dockerfile
├── database/
│   └── init.sql             # MySQL schema and initial data
├── k8s/                     # Kubernetes application manifests
├── Evidence/
│   ├── 01-Application/
│   ├── 02-Docker/
│   ├── 03-SonarQube/
│   ├── 04-Trivy/
│   ├── 05-Registry/
│   ├── 06-Jenkins/
│   ├── 07-EKS/
│   ├── 08-Kubernetes/
│   ├── 09-Monitoring/
│   └── 10-Final/
├── Jenkinsfile              # Jenkins CI pipeline
├── docker-compose.yml       # Local multi-container setup
├── sonar-project.properties # SonarQube project configuration
└── README.md
```

## 4. Application Features

- React-based blog interface.
- User registration and login.
- Authentication using JWT.
- Blog post creation and viewing.
- Node.js/Express REST API.
- MySQL database integration.
- Application health and readiness endpoints.
- Backend metrics endpoint for monitoring.

## 5. Jenkins CI Pipeline

The repository's `Jenkinsfile` defines these stages:

1. **Checkout** — retrieves source code from Git.
2. **Build and Test** — installs backend and frontend dependencies, runs backend tests and builds the frontend.
3. **SonarQube Analysis** — performs static code analysis.
4. **Quality Gate** — checks the SonarQube quality-gate result.
5. **Docker Build** — builds backend and frontend images.
6. **Trivy Security Scan** — scans both images for HIGH and CRITICAL vulnerabilities.
7. **Push Images to Nexus** — authenticates to Nexus and pushes tagged backend and frontend images.

The Jenkinsfile covers CI, image scanning and image publishing. **The EKS deployment is not an automated stage in this Jenkinsfile.** Kubernetes deployment and runtime validation are documented separately through the manifests and project evidence.

The registry endpoint and Jenkins credentials must be configured for the environment in which the pipeline is run. No credentials or passwords should be committed to Git.

## 6. Kubernetes and Amazon EKS

The project includes Kubernetes manifests for the frontend, backend and MySQL application components.

The recorded deployment validation included:

- Amazon EKS cluster and worker node group.
- Three worker nodes in Ready state.
- Frontend and backend workloads.
- Backend-to-MySQL connectivity.
- Kubernetes services and endpoints.
- MySQL StatefulSet and persistent storage using AWS EBS.
- Public application access during the validation period.

The AWS cluster and supporting resources have since been deleted. The manifests are retained as project configuration and are not currently deployed.

## 7. Monitoring

Prometheus and Grafana were used during the project validation.

The evidence includes Prometheus target status, Kubernetes monitoring views, and Grafana CPU and memory dashboards.

## 8. Run Locally

Prerequisites:

- Docker Desktop with Docker Compose.
- Node.js is optional when running the application entirely through Docker.

Create the backend environment file from its example:

```powershell
Copy-Item backend/.env.example backend/.env
```

Review `backend/.env` and set suitable local database credentials and a JWT secret. Set matching database credentials in the environment used by Docker Compose.

Start the application:

```bash
docker compose up --build
```

Local endpoints:

| Component | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend health | http://localhost:5000/healthz |

Stop the containers:

```bash
docker compose down
```

To remove local database data as well:

```bash
docker compose down -v
```

## 9. Evidence

The `Evidence/` directory contains screenshots captured during the project implementation and validation, including:

- Application homepage, registration and login.
- Backend health checks and MySQL tables.
- Dockerfiles and image builds.
- Jenkins pipeline and build output.
- SonarQube analysis and quality gate.
- Trivy image scan results.
- Nexus repository and pushed images.
- EKS cluster and worker nodes.
- Kubernetes workloads, services and persistent storage.
- Prometheus targets and Grafana dashboards.

These screenshots document the project validation at the time they were captured. They do not indicate that the deleted AWS infrastructure is still running.

## 10. Security Notes

- Do not commit `.env` files, passwords, access keys or tokens.
- Use Jenkins credentials for pipeline authentication.
- Replace all example credentials and image references before deploying.
- Review container scan results before publishing images.
- Configure environment-specific registry endpoints and Kubernetes secrets securely.

## 11. Project Outcome

This project demonstrates an end-to-end understanding of a three-tier application and its DevOps lifecycle: application development, Docker containerization, Jenkins CI, SonarQube quality analysis, Trivy security scanning, Nexus image publishing, Kubernetes deployment on Amazon EKS, persistent database storage, and Prometheus/Grafana monitoring.
