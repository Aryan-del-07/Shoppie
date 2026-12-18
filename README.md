# Shoppie

Shoppie is a MERN e-commerce application with a DevOps workflow for validating the code, building and publishing a container image, and preparing a Helm chart for Kubernetes.

## DevOps workflow

The GitHub Actions workflow in `.github/workflows/ci.yaml` runs for pull requests and pushes to `main`, and can also be started manually.

### CI checks

The workflow runs the following checks:

- Installs backend and frontend dependencies with Node.js 22.
- Checks backend JavaScript syntax.
- Runs frontend tests and builds the React app.
- Lints the Helm chart.
- Runs ESLint and CodeQL analysis.

### Image build and chart update

On pushes to `main`, after the checks pass, the workflow:

1. Builds the image using the root `Dockerfile` and publishes it to Docker Hub as both `latest` and the GitHub Actions run ID.
2. Updates `shoppie-chart/values.yaml` with the Docker Hub image repository and run ID tag, then commits and pushes that chart change.

Configure these GitHub Actions secrets for image publishing: `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN`. The image is built in two stages: Node.js 22 builds the frontend and installs production backend dependencies, then a non-root distroless Node.js 22 image serves the built app and backend on port `5000`.

The workflow prepares the image and chart but does not deploy to a Kubernetes cluster.

## Kubernetes and Helm

The repository includes Kubernetes resources in `K8n/manifests/` and an installable Helm chart in `shoppie-chart/`.

The chart and manifests configure three Shoppie replicas, a `ClusterIP` service, and an NGINX ingress. The deployment includes startup, readiness, and liveness probes, and reads application settings from a Kubernetes Secret named `shoppie-secrets`. Required secret keys are `MONGO_URI` and `JWT_SECRET`; Cloudinary, Razorpay, and email settings are optional in the manifests and chart.

To validate and render the chart locally:

```sh
helm lint ./shoppie-chart
helm template shoppie ./shoppie-chart
```

To install it into a cluster where the required secret and an NGINX ingress controller are available:

```sh
helm upgrade --install shoppie ./shoppie-chart
```

### Argo CD

Argo CD is not configured in this repository: there is no Argo CD `Application` or other Argo CD deployment manifest. The Helm chart can be used as the source for an Argo CD application, but creating that application and configuring cluster access and sync behavior are separate deployment steps. The GitHub Actions workflow currently updates the chart values; it does not trigger Argo CD or perform a cluster deployment.

## Application overview

Shoppie is a MERN (MongoDB, Express, React, and Node.js) online store with product browsing, authentication, cart and checkout, order management, and admin features. The backend serves the frontend build from the same container.

## Run locally

Requirements: Node.js 22, MongoDB, and the external credentials needed for any enabled integrations.

Install dependencies and run both applications from the repository root:

```sh
npm install
npm --prefix Backend install
npm --prefix frontend install --legacy-peer-deps
npm run dev
```

The backend runs on port `5000` and the React development server on port `3000`. Configure backend environment variables in `Backend/.env`; see the backend configuration code for the settings used by the database, authentication, image upload, payments, and email integrations.

To build and run the production container:

```sh
docker build -t shoppie .
docker run --rm --env-file Backend/.env -p 5000:5000 shoppie
```

Open `http://localhost:5000` for the application.

## Repository layout

```text
.
├── .github/workflows/ci.yaml  # CI, image publishing, and chart update
├── Backend/                   # Express API
├── frontend/                  # React application
├── Dockerfile                 # Multi-stage production image
├── K8n/manifests/             # Kubernetes Deployment, Service, and Ingress
└── shoppie-chart/             # Helm chart
```
