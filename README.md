
# Shoppie — CI/CD & GitOps-Driven E-Commerce Platform

![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Containerization-2496ED?style=flat-square&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-Orchestration-326CE5?style=flat-square&logo=kubernetes&logoColor=white)
![Helm](https://img.shields.io/badge/Helm-Package%20Management-0F1689?style=flat-square&logo=helm&logoColor=white)
![Argo CD](https://img.shields.io/badge/Argo%20CD-GitOps-EF7B4D?style=flat-square&logo=argo&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-CI%2FCD-2088FF?style=flat-square&logo=githubactions&logoColor=white)
![CodeQL](https://img.shields.io/badge/CodeQL-Security%20Analysis-181717?style=flat-square&logo=github&logoColor=white)
![NGINX](https://img.shields.io/badge/NGINX-Ingress-009639?style=flat-square&logo=nginx&logoColor=white)

[![Shoppie CI](https://github.com/Aryan-del-07/Shoppie/actions/workflows/ci.yaml/badge.svg)](https://github.com/Aryan-del-07/Shoppie/actions/workflows/ci.yaml)

## Overview

Shoppie is a full-stack MERN e-commerce application integrated with an automated CI/CD pipeline, containerized application delivery, Kubernetes orchestration, and GitOps-based deployment architecture.

The project demonstrates the software delivery lifecycle, from source code validation and static security analysis to container image publishing, automated Helm configuration updates, and external Argo CD reconciliation.

The application serves as a practical workload for implementing DevOps engineering practices, including:

- Automated continuous integration and quality gates
- Static application security testing
- Multi-stage Docker builds
- Non-root distroless containers
- Container image versioning and registry management
- Declarative Kubernetes deployments
- Helm-based application packaging
- Automated GitOps configuration updates
- Secret-based runtime configuration
- Kubernetes application health management

---

## Table of Contents

- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [CI/CD Pipeline](#cicd-pipeline)
- [Docker and Containerization](#docker-and-containerization)
- [Container Registry and Image Versioning](#container-registry-and-image-versioning)
- [Kubernetes Architecture](#kubernetes-architecture)
- [Helm Chart](#helm-chart)
- [GitOps with Argo CD](#gitops-with-argo-cd)
- [Security and DevSecOps](#security-and-devsecops)
- [Engineering Highlights](#engineering-highlights)
- [Application Features](#application-features)
- [Getting Started](#getting-started)
- [Kubernetes Deployment](#kubernetes-deployment)
- [Repository Structure](#repository-structure)
- [Future Improvements](#future-improvements)

---

## Architecture

### DevOps Delivery Architecture

```mermaid
flowchart TD
    A["Developer"] --> B["GitHub Repository"]
    B --> C["GitHub Actions"]

    C --> D["Validation"]
    C --> E["Code Quality"]
    C --> F["Static Security Analysis"]

    D --> G["All CI Jobs Successful"]
    E --> G
    F --> G

    G --> H{"Push to main?"}

    H -->|No| I["CI Complete"]
    H -->|Yes| J["Docker Buildx"]

    J --> K["Docker Hub"]
    K --> L["Update Helm Image Tag"]
    L --> M["Automated Git Commit"]
    M --> N["Git Repository"]

    N -.-> O["Argo CD"]
    O -.-> P["Kubernetes Cluster"]

    P --> Q["Shoppie Application"]

    style C fill:#2088ff,color:#fff
    style J fill:#2496ed,color:#fff
    style K fill:#2496ed,color:#fff
    style O fill:#ef7b4d,color:#fff
    style P fill:#326ce5,color:#fff
    style G fill:#238636,color:#fff
```

GitHub Actions handles continuous integration, container image publishing, and deployment configuration updates.

Argo CD is configured externally to reconcile the desired application state from Git. GitHub Actions does not directly access or deploy to the Kubernetes cluster.

The dashed connections represent the externally managed GitOps deployment layer.

---

## Technology Stack

### DevOps and Infrastructure

| Technology | Purpose |
|---|---|
| GitHub Actions | CI/CD workflow automation |
| Docker | Application containerization |
| Docker Buildx | BuildKit-based container builds |
| BuildKit | Container build and layer caching |
| Docker Hub | Container image registry |
| Kubernetes | Container orchestration |
| Helm | Kubernetes application packaging |
| Argo CD | External GitOps reconciliation |
| NGINX Ingress | Kubernetes HTTP traffic routing |
| CodeQL | Static application security analysis |
| ESLint | Automated code quality validation |
| Git | Version control and desired-state configuration |

### Application

| Technology | Purpose |
|---|---|
| React 19 | Frontend application |
| Redux Toolkit | Client-side state management |
| Node.js 22 | JavaScript runtime |
| Express.js | REST API and frontend asset serving |
| MongoDB | Application database |
| Mongoose | MongoDB object modeling |
| JWT | User authentication |
| bcrypt | Password hashing |
| Razorpay | Payment processing |
| Cloudinary | Image storage and delivery |
| Nodemailer | Email notifications |

---

## CI/CD Pipeline

The CI workflow is defined in:

```text
.github/workflows/ci.yaml
```

### Workflow Triggers

| Event | Validation | Image Publishing | Helm Update |
|---|---|---|---|
| Pull request to `main` | Yes | No | No |
| Push to `main` | Yes | Yes | Yes |
| Manual workflow dispatch | Yes | No | No |

Image publishing and Helm updates execute only after successful validation on pushes to `main`.

### Pipeline Jobs

The workflow consists of five jobs, with three independent validation jobs running in parallel.

```mermaid
flowchart LR
    A["Workflow Trigger"] --> B["validate"]
    A --> C["code-quality"]
    A --> D["static-analysis"]

    B --> E["publish-image"]
    C --> E
    D --> E

    E --> F["update-helm-chart"]

    style B fill:#238636,color:#fff
    style C fill:#238636,color:#fff
    style D fill:#238636,color:#fff
    style E fill:#2496ed,color:#fff
    style F fill:#6f42c1,color:#fff
```

| Job | Responsibilities |
|---|---|
| `validate` | Backend syntax checks, frontend tests, production build, Helm lint |
| `code-quality` | Frontend ESLint analysis with zero warnings allowed |
| `static-analysis` | CodeQL analysis for JavaScript and TypeScript |
| `publish-image` | Build and publish versioned Docker images |
| `update-helm-chart` | Update image values and push an automated Git commit |

### Continuous Integration

The validation workflow performs:

1. Node.js 22 runtime setup.
2. Dependency installation using npm lock files.
3. Backend JavaScript syntax validation.
4. Automated frontend tests.
5. React production build validation.
6. Helm chart linting.
7. ESLint code quality checks.
8. CodeQL static security analysis.

### Quality Gates

The image publishing job depends on the successful completion of all three validation jobs.

If validation fails:

- Container image publishing does not execute.
- Helm image values are not updated.
- The pipeline does not promote the failed build.

This prevents unsuccessful CI executions from advancing to the image publication stage.

### Build Optimizations

- Parallel execution of independent CI jobs.
- npm dependency caching.
- Lock-file-based dependency installation.
- Docker Buildx and BuildKit layer caching.
- Reusable Docker dependency layers.

---

## Docker and Containerization

Shoppie uses a two-stage Docker build to separate application compilation from the production runtime.

```mermaid
flowchart TD
    subgraph BUILD["Stage 1 — Build"]
        A["Node.js 22"]
        A --> B["Install Frontend Dependencies"]
        B --> C["Build React Application"]
        A --> D["Install Backend Production Dependencies"]
    end

    subgraph RUN["Stage 2 — Runtime"]
        E["Distroless Node.js 22"]
        E --> F["Backend Source and Dependencies"]
        E --> G["Compiled React Assets"]
        F --> H["Express Server"]
        G --> H
        H --> I["Port 5000"]
    end

    C --> G
    D --> F
```

### Stage 1 — Build

The build stage:

- Installs frontend dependencies.
- Generates the React production build.
- Installs backend production dependencies.
- Prepares the backend source and compiled frontend assets.

### Stage 2 — Runtime

The production stage uses a Google Distroless Node.js 22 image.

The runtime container:

- Executes as a non-root user.
- Contains production backend dependencies.
- Includes compiled React assets.
- Serves the frontend and REST API through Express.
- Exposes application port `5000`.
- Runs with `NODE_ENV=production`.

### Container Engineering Practices

| Practice | Engineering Benefit |
|---|---|
| Multi-stage builds | Separates build tooling from runtime |
| Distroless runtime | Reduces unnecessary runtime packages and attack surface |
| Non-root execution | Limits application process privileges |
| Production-only dependencies | Excludes backend development dependencies |
| BuildKit caching | Enables reuse of container build layers |
| Dependency layer separation | Improves cache reuse when source files change |
| `.dockerignore` | Excludes unnecessary files from the build context |
| npm lock files | Supports reproducible dependency installation |

The final image does not include a conventional shell or package manager, reducing unnecessary runtime components.

---

## Container Registry and Image Versioning

Docker images are published to Docker Hub after successful CI validation.

### Image Tagging Strategy

Each successful publishing execution creates two image tags:

```text
<dockerhub-username>/shoppie:latest
<dockerhub-username>/shoppie:<github-run-id>
```

The `latest` tag provides a convenient reference to the latest published build.

The GitHub Actions run-ID tag provides traceability between:

- A GitHub Actions workflow execution.
- A published container image.
- The Helm deployment configuration.
- An automated chart update commit.

Run-ID tags are used for deployment configuration instead of relying exclusively on `latest`.

### Build Cache

Docker Buildx uses the GitHub Actions cache backend:

```yaml
cache-from: type=gha
cache-to: type=gha,mode=max
```

This allows reusable build layers to be retained across CI executions.

### Registry Authentication

Docker Hub authentication is managed through GitHub Actions repository secrets.

| Secret | Purpose |
|---|---|
| `DOCKERHUB_USERNAME` | Docker Hub account username |
| `DOCKERHUB_TOKEN` | Docker Hub access token |

Registry credentials are not embedded directly in the workflow.

### Automated Image Propagation

After publishing an image, the workflow:

1. Updates the image repository in `shoppie-chart/values.yaml`.
2. Updates the image tag using the GitHub Actions run ID.
3. Verifies that the expected values were written.
4. Creates an automated Git commit.
5. Pushes the updated deployment configuration to the repository.

This removes the need to manually update Helm image versions after each successful image publication.

---

## Kubernetes Architecture

Shoppie includes declarative Kubernetes manifests and a reusable Helm chart.

```mermaid
flowchart TD
    A["Client"] --> B["NGINX Ingress"]
    B --> C["ClusterIP Service :80"]

    C --> D["Shoppie Pod 1 :5000"]
    C --> E["Shoppie Pod 2 :5000"]
    C --> F["Shoppie Pod 3 :5000"]

    G["Kubernetes Secret"] -.-> D
    G -.-> E
    G -.-> F

    D --> H["External MongoDB"]
    E --> H
    F --> H

    D --> I["External Integrations"]
    E --> I
    F --> I

    style B fill:#009639,color:#fff
    style C fill:#326ce5,color:#fff
    style D fill:#326ce5,color:#fff
    style E fill:#326ce5,color:#fff
    style F fill:#326ce5,color:#fff
    style G fill:#6f42c1,color:#fff
    style H fill:#47a248,color:#fff
```

### Kubernetes Resources

| Resource | Configuration |
|---|---|
| Deployment | Three application replicas |
| Service | ClusterIP |
| Ingress | NGINX Ingress |
| Container port | 5000 |
| Service port | 80 |
| Image pull policy | Always |
| Configuration | Kubernetes Secret references |
| Database | External MongoDB |

### Application Replicas

The Deployment specifies three application replicas.

This enables Kubernetes to maintain the desired replica count and distribute Service traffic across ready application pods.

Actual availability depends on the cluster topology and external application dependencies.

### Health Probes

The Deployment configures all three Kubernetes health probe types.

| Probe | Endpoint | Period | Purpose |
|---|---|---|---|
| Startup | `/` | 10 seconds | Allows application initialization |
| Readiness | `/` | 5 seconds | Controls eligibility for Service traffic |
| Liveness | `/` | 10 seconds | Detects unresponsive containers |

The startup probe is configured with a failure threshold of 30.

The current probes use the application's root HTTP endpoint rather than dedicated dependency-aware health endpoints.

### Runtime Configuration

Application credentials and external service settings are injected through a Kubernetes Secret named:

```text
shoppie-secrets
```

Required configuration:

| Environment Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection |
| `JWT_SECRET` | JWT authentication |

Optional Secret references:

| Environment Variable | Purpose |
|---|---|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary configuration |
| `CLOUDINARY_API_KEY` | Cloudinary authentication |
| `CLOUDINARY_API_SECRET` | Cloudinary authentication |
| `RAZORPAY_KEY_ID` | Razorpay integration |
| `RAZORPAY_KEY_SECRET` | Razorpay authentication |
| `EMAIL_USER` | Email integration |
| `EMAIL_PASS` | Email authentication |

The Secret must be created in the target namespace before deployment.

---

## Helm Chart

The Helm chart is located in:

```text
shoppie-chart/
```

### Chart Structure

```text
shoppie-chart/
├── Chart.yaml
├── values.yaml
└── templates/
    ├── _helpers.tpl
    ├── deployment.yaml
    ├── service.yaml
    └── ingress.yaml
```

The chart packages the application into reusable Kubernetes resource templates.

### Configurable Parameters

The chart supports configuration of:

- Application replica count.
- Docker image repository.
- Container image tag.
- Image pull policy.
- Kubernetes Secret references.
- Service type and port.
- Ingress enablement.
- Ingress class, annotations, hosts, and paths.
- Application naming overrides.

### Chart Validation

Validate the chart:

```bash
helm lint ./shoppie-chart
```

Render the generated Kubernetes manifests:

```bash
helm template shoppie ./shoppie-chart
```

Helm linting is also integrated into the GitHub Actions validation workflow.

### Automated Chart Updates

The CI workflow updates the image repository and tag in:

```text
shoppie-chart/values.yaml
```

This keeps the desired application image version in version control and prepares the chart for GitOps reconciliation.

---

## GitOps with Argo CD

The project separates continuous integration from Kubernetes deployment reconciliation.

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant Git as GitHub
    participant CI as GitHub Actions
    participant Registry as Docker Hub
    participant Argo as Argo CD
    participant K8s as Kubernetes

    Dev->>Git: Push application changes
    Git->>CI: Trigger workflow
    CI->>CI: Run validation and security checks
    CI->>Registry: Publish versioned image
    CI->>Git: Commit updated Helm image values
    Argo->>Git: Observe desired-state changes
    Argo->>K8s: Reconcile Helm resources
    K8s->>Registry: Pull configured image
```

### Continuous Integration Responsibilities

GitHub Actions is responsible for:

- Code validation.
- Automated testing.
- Static security analysis.
- Container image building.
- Registry publishing.
- Helm image version updates.

### Continuous Delivery Responsibilities

Argo CD is responsible for reconciling the desired Kubernetes configuration stored in Git, according to its externally configured synchronization policy.

This architecture provides:

- Separation between CI and deployment reconciliation.
- Git-visible application configuration.
- Traceable container image versions.
- Declarative deployment definitions.
- Reduced need for direct cluster access from CI.
- Automated propagation of application image changes.

### External Configuration

The Argo CD Application resource, destination cluster, repository registration, and synchronization policy are managed outside this repository.

The repository does not include Argo CD installation or cluster provisioning configuration.

GitHub Actions does not execute `kubectl apply` or `helm upgrade` against the cluster.

---

## Security and DevSecOps

Security and code quality practices are integrated into the application delivery workflow.

| Practice | Implementation |
|---|---|
| Static application security testing | CodeQL |
| Code quality enforcement | ESLint with zero warnings allowed |
| Container privilege reduction | Non-root runtime user |
| Reduced runtime attack surface | Distroless container image |
| Dependency management | npm lock files |
| Registry credential management | GitHub Actions Secrets |
| Runtime credential management | Kubernetes Secret references |
| Build context exclusions | `.dockerignore` |
| Application authentication | JWT |
| Password protection | bcrypt |
| Application authorization | Role-based admin middleware |

GitHub Actions uses read-only repository permissions by default, with additional job-specific permissions for CodeQL reporting and automated Helm configuration commits.

CodeQL provides static application security analysis. Dedicated dependency scanning, container vulnerability scanning, image signing, and SBOM generation are not currently integrated.

---

## Engineering Highlights

| Metric | Implementation |
|---|---|
| CI/CD workflow jobs | 5 |
| Parallel validation jobs | 3 |
| Docker build stages | 2 |
| Image tags per publishing execution | 2 |
| Configured Kubernetes replicas | 3 |
| Kubernetes health probe types | 3 |
| Core Kubernetes resource types | 3 |
| Frontend test cases currently in source | 4 |
| Required runtime Secret keys | 2 |
| Application runtime | Node.js 22 |
| Container application port | 5000 |

### Key Engineering Decisions

#### Multi-stage containerization

Build-time dependencies and tooling are separated from the production runtime.

#### Distroless and non-root execution

The production container excludes conventional operating-system shells and package managers and runs without root privileges.

#### Versioned container delivery

GitHub Actions run-ID tags connect deployment configuration with a specific workflow execution.

#### Automated configuration management

Helm image values are updated automatically after image publishing, eliminating manual image-tag changes.

#### Declarative Kubernetes packaging

Kubernetes resources are represented through version-controlled manifests and reusable Helm templates.

#### CI and CD separation

GitHub Actions prepares application artifacts and desired-state configuration, while Argo CD manages external deployment reconciliation.

---

## Application Features

Shoppie provides a full-stack e-commerce application with:

### Customer Features

- User registration and authentication.
- Product browsing.
- Product details and reviews.
- Shopping cart management.
- Checkout and payment processing.
- Order history and tracking.

### Administration Features

- Product management.
- Order management.
- Administrative access control.
- Sales-related application features.

### External Integrations

- Razorpay payment gateway.
- Cloudinary image management.
- Nodemailer email notifications.
- MongoDB data persistence.

---

## Getting Started

### Prerequisites

For local application development:

- Node.js 22
- npm
- MongoDB
- Credentials for enabled external integrations

For containerized development:

- Docker

For Kubernetes deployment:

- Kubernetes cluster
- kubectl
- Helm
- NGINX Ingress Controller
- Required Kubernetes Secret

### Clone the Repository

```bash
git clone https://github.com/Aryan-del-07/Shoppie.git
cd Shoppie
```

### Install Dependencies

```bash
npm install
npm --prefix Backend install
npm --prefix frontend install --legacy-peer-deps
```

### Configure Environment Variables

Create a local environment file:

```text
Backend/.env
```

Refer to the backend environment example and configuration code for the required application settings.

Do not commit actual credentials or environment files containing secrets.

### Run the Application

```bash
npm run dev
```

| Component | Address |
|---|---|
| React development server | http://localhost:3000 |
| Express backend | http://localhost:5000 |

---

## Run with Docker

Build the production image:

```bash
docker build -t shoppie .
```

Run the container:

```bash
docker run --rm \
  --env-file Backend/.env \
  -p 5000:5000 \
  shoppie
```

Access the application:

```text
http://localhost:5000
```

The production Express server serves both the REST API and the compiled React application from a single container.

---

## Kubernetes Deployment

Ensure that a Kubernetes cluster and an NGINX Ingress Controller are available.

### Create the Required Secret

Create the Secret in the target namespace using your actual MongoDB and JWT configuration.

```bash
kubectl create secret generic shoppie-secrets \
  --from-env-file=Backend/.env
```

Keep the environment file private and ensure that it contains the required configuration.

Include any additional integration settings needed by the application.

### Validate the Chart

```bash
helm lint ./shoppie-chart
```

### Render Kubernetes Resources

```bash
helm template shoppie ./shoppie-chart
```

### Deploy Using Helm

```bash
helm upgrade --install shoppie ./shoppie-chart
```

### Verify Kubernetes Resources

```bash
kubectl get deployments
kubectl get pods
kubectl get services
kubectl get ingress
```

Check the Deployment rollout:

```bash
kubectl rollout status deployment/shoppie
```

Inspect application logs:

```bash
kubectl logs deployment/shoppie
```

### Local Access Through Port Forwarding

```bash
kubectl port-forward svc/shoppie 8080:80
```

Open:

```text
http://localhost:8080
```

Use the actual generated Deployment and Service names if Helm naming overrides are configured.

For an Argo CD-managed environment, deployment should instead be reconciled through the configured Argo CD Application to avoid conflicting manual release management.

### Uninstall

For a manually installed Helm release:

```bash
helm uninstall shoppie
```

---

## Repository Structure

```text
Shoppie/
│
├── .github/
│   └── workflows/
│       └── ci.yaml
│
├── Backend/
│   └── ... Express API and application logic
│
├── frontend/
│   └── ... React application
│
├── K8n/
│   └── manifests/
│       ├── deployment.yaml
│       ├── service.yaml
│       └── ingress.yaml
│
├── shoppie-chart/
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
│       ├── _helpers.tpl
│       ├── deployment.yaml
│       ├── service.yaml
│       └── ingress.yaml
│
├── Dockerfile
├── .dockerignore
└── README.md
```

The standalone Kubernetes manifests provide an alternative deployment definition. Automated image version updates target the Helm chart rather than the standalone manifests.

---

## Future Improvements

Potential enhancements to the current implementation:

- [ ] Integrate Trivy container vulnerability scanning.
- [ ] Add automated dependency vulnerability scanning.
- [ ] Configure dedicated application health endpoints.
- [ ] Define Kubernetes CPU and memory requests and limits.
- [ ] Implement Horizontal Pod Autoscaling.
- [ ] Configure Pod Disruption Budgets.
- [ ] Add Kubernetes security contexts and network policies.
- [ ] Integrate Prometheus and Grafana monitoring.
- [ ] Configure centralized application logging.
- [ ] Automate infrastructure provisioning with Terraform.
- [ ] Add environment-specific Helm values.
- [ ] Configure workflow concurrency controls.
- [ ] Add automated deployment verification.
- [ ] Implement image signing and SBOM generation.
- [ ] Expand automated backend and integration test coverage.

These enhancements represent potential future work and are not claimed as currently implemented features.

---

## Author

**Aryan Sahoo**

Computer Science and Engineering — VIT-AP University

Interested in Cloud Engineering, DevOps, Kubernetes, and Software Engineering.

- GitHub: [Aryan-del-07](https://github.com/Aryan-del-07)
- LinkedIn: [Aryan Sahoo](https://linkedin.com/in/aryan-sahoo)

├── Backend/                   # Express API
├── frontend/                  # React application
├── Dockerfile                 # Multi-stage production image
├── K8n/manifests/             # Kubernetes Deployment, Service, and Ingress
└── shoppie-chart/             # Helm chart
```
