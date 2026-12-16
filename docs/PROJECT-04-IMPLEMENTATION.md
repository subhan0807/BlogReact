# Project 04 — Implementation and Evidence Notes

## Project objective

Build and deploy a three-tier blog application on Amazon EKS, with a Jenkins-based CI pipeline integrating code quality checks, container security scanning, and a Nexus Docker registry.

## Application components

- **Frontend:** React application served through Nginx.
- **Backend:** Node.js and Express API.
- **Database:** MySQL with persistent storage.
- **Platform:** Amazon EKS in `ap-south-1`.

## CI pipeline actually present in the repository

The committed `Jenkinsfile` implements the following sequence:

| Order | Stage | Implemented action |
|---|---|---|
| 1 | Checkout | Checks out source using Jenkins SCM configuration. |
| 2 | Build and Test | Runs backend `npm ci` and `npm test -- --runInBand`; installs frontend dependencies and runs `npm run build`. |
| 3 | SonarQube Analysis | Runs SonarScanner using the Jenkins SonarQube installation named `SonarQube`. |
| 4 | Quality Gate | Waits up to five minutes for the SonarQube Quality Gate and aborts on failure. |
| 5 | Docker Build | Builds backend and frontend images tagged with `BUILD_NUMBER`. |
| 6 | Trivy Security Scan | Scans both images and is configured to fail on HIGH or CRITICAL vulnerabilities. |
| 7 | Push Images to Nexus | Uses Jenkins credential ID `nexus-docker-creds` and pushes both tagged images to the Nexus Docker registry. |

The pipeline registry variable is `NEXUS_REGISTRY = localhost:8082`. The Jenkinsfile does not contain an ECR push or an EKS deployment stage.

## EKS environment used during the project

- Cluster: `project04-blog-eks`
- Region: `ap-south-1`
- Worker node group: `blog-workers`
- Application namespace: `blogapp`
- Monitoring namespace: `monitoring`
- MySQL persistent storage: 5 GiB gp3 PVC

The application was deployed to EKS separately from the Jenkins pipeline. Kubernetes manifests in the repository describe the workload configuration. The frontend manifest currently references the Nexus-hosted image and uses a LoadBalancer service. The deployment was validated while the environment was running.

## Monitoring and evidence

Prometheus and Grafana were part of the deployed monitoring environment. Refer to the screenshots in the repository's `Evidence/` directory and the consolidated evidence archive prepared for the submission. Screenshots should be used as the record of what was configured and observed; this document does not infer additional alert rules, dashboards, or pipeline stages beyond that evidence.

## Deployment boundary and current status

The Jenkins pipeline automates source validation, SonarQube quality analysis, Docker image creation, Trivy scanning, and image publication to Nexus. Kubernetes deployment, rollout checks, and application validation were completed separately on the EKS environment.

After evidence collection, the project-specific AWS resources were cleaned up to avoid ongoing charges. The cluster, worker nodes, compute instances, and load balancer endpoint are therefore not expected to be running now. The source repository and screenshots remain available for review.

## Security and reproducibility

- Keep passwords, JWT secrets, AWS credentials, and registry credentials out of Git.
- Supply credentials through Jenkins credential bindings or a secrets manager.
- Replace manifest placeholders before deploying in a new environment.
- Recreate AWS infrastructure only when required and with cost controls in place.
- A future automated Jenkins-to-EKS deployment stage would be a separate enhancement and must be tested against a recreated cluster before being described as completed.
