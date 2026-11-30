# CloudSpend Guard Lite

### AI-Assisted Cloud Cost Monitoring & Optimization

CloudSpend Guard Lite is a lightweight cloud cost monitoring and optimization prototype designed to help identify unusual spending patterns, detect potential cloud waste, and provide actionable cost optimization insights.

It analyzes simulated cloud usage data, highlights spending anomalies, identifies underutilized compute resources, and visualizes cloud spending through an interactive dashboard.

Built for the AWS Builder Center challenge **"Can Your Agent Review Your Cloud Architecture?"**

---

## Problem Statement

Cloud infrastructure costs can grow unexpectedly due to resource over-provisioning, sudden increases in service usage, underutilized compute resources, and a lack of visibility into daily spending.

For students, developers, and small teams, identifying these issues manually can be difficult. Cloud billing dashboards provide cost information, but understanding which resources need attention and what actions could reduce unnecessary spending requires additional analysis.

CloudSpend Guard Lite addresses this problem by transforming cloud usage data into actionable insights.

## Solution

CloudSpend Guard Lite provides a simple cloud cost analysis dashboard that:

- Tracks total cloud spending across services.
- Visualizes daily spending trends.
- Breaks down costs by cloud service.
- Detects unusual spending increases.
- Identifies potentially underutilized EC2 instances.
- Provides optimization recommendations based on usage patterns.

The project uses a deterministic analysis engine to evaluate the data and present explainable findings rather than relying on AI-generated cost calculations.

---

## Key Features

### 1. Cloud Spending Overview
- Total analyzed cloud spending
- Average daily spending
- Estimated month-end spending
- Detected anomaly count

### 2. Spending Trend Analysis
Visualizes daily cloud spending through an interactive chart to help users understand cost fluctuations and identify unusual patterns.

### 3. Service Cost Breakdown
Displays spending across services such as:
- Amazon EC2
- Amazon S3
- Amazon RDS
- AWS Lambda

### 4. Cost Anomaly Detection
Compares recent service spending against a historical baseline to identify unusual increases.

The anomaly detection logic considers both percentage increase and absolute cost difference to avoid flagging insignificant changes.

### 5. Resource Waste Detection
Identifies EC2 instances with consistently low average CPU utilization and highlights them as potential optimization opportunities.

### 6. Actionable Recommendations
Provides findings that help users investigate unnecessary spending, review instance utilization, and consider resource optimization.

### 7. Serverless-Ready Backend
The backend is built with FastAPI and packaged for AWS Lambda using Mangum, with an AWS SAM template for serverless configuration and local testing.

---

## Architecture

```mermaid
flowchart TD
    A[Simulated Cloud Usage CSV] --> B[FastAPI Cost Analyzer]
    B --> C[Spending Analysis]
    B --> D[Anomaly Detection]
    B --> E[Resource Waste Detection]
    C --> F[Analysis API]
    D --> F
    E --> F
    F --> G[React Dashboard]
    G --> H[Cost Charts and KPIs]
    G --> I[Anomalies and Findings]
```

### Architecture Components

| Component | Responsibility |
|---|---|
| React Dashboard | Interactive cloud cost visualization |
| FastAPI | API endpoints and analysis delivery |
| Analyzer Engine | Cost calculations, anomaly detection and utilization analysis |
| CSV Dataset | Simulated cloud resource usage and cost data |
| AWS SAM | Lambda packaging and local API emulation |
| Mangum | Adapts FastAPI to the AWS Lambda handler interface |

---

## Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- Recharts

### Backend
- Python
- FastAPI
- Pandas
- NumPy
- Mangum

### Local Serverless Testing
- AWS Serverless Application Model (SAM)
- Docker

### Data
- Synthetic cloud usage dataset in CSV format

---

## How It Works

### Spending Analysis
The analyzer reads the cloud usage dataset, aggregates cost information, and calculates total spending, service-wise cost breakdown, and daily spending trends.

### Anomaly Detection

The system compares the latest daily service cost with the average cost of the preceding seven days.

A spending anomaly is flagged when:

- The cost increase is at least 40%.
- The absolute increase is at least $10.

Severity is classified based on the increase:

- **HIGH:** Increase of 100% or more.
- **MEDIUM:** Increase of at least 40% but less than 100%.

This dual-threshold approach helps avoid alerts for small percentage changes in low-cost services.

### Resource Utilization Analysis

EC2 resources with average CPU utilization below 10% are identified as potential underutilized instances.

These resources are highlighted for further investigation and possible rightsizing or workload optimization.

> Findings are recommendations for investigation, not automatic resource deletion or modification.

---

## Project Structure

```text
cloudspend-guard/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   └── analyzer.py
│   │
│   ├── data/
│   │   └── cloud_usage.csv
│   │
│   ├── scripts/
│   │   └── generate_data.py
│   │
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   └── App.jsx
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── template.yaml
├── README.md
└── .gitignore
```

---

## Getting Started

### Prerequisites

Install the following:

- Python 3.10+
- Node.js and npm
- Docker Desktop
- AWS SAM CLI

> AWS account deployment is not required to run this project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/cloudspend-guard.git
cd cloudspend-guard
```

### 2. Set Up Backend

Navigate to the backend:

```bash
cd backend
```

Create a virtual environment:

**Windows**
```powershell
python -m venv .venv
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend API will be available at:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 3. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL displayed in your terminal, typically:

```text
http://localhost:5173
```

### 4. Run with AWS SAM Local

To test the Lambda-compatible backend locally, stop the standalone backend if necessary and return to the project root.

Build the serverless application:

```bash
sam build
```

Start the local API:

```bash
sam local start-api --port 3000
```

The local API endpoint will be:

```text
http://127.0.0.1:3000
```

The frontend can connect to the SAM local endpoint to test the application in a Lambda-like environment using Docker.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API status |
| GET | `/health` | Health check |
| GET | `/analyze` | Returns cloud cost analysis results |

### Health Check

```http
GET /health
```

Expected response:

```json
{
  "status": "healthy"
}
```

### Analyze Usage

```http
GET /analyze
```

Returns analysis results including:

- Total spend
- Daily spending trend
- Service breakdown
- Cost anomalies
- Potential resource waste findings

---

## Dataset

The project currently uses a simulated cloud usage dataset.

The dataset includes 30 days of generated usage records across multiple cloud resources, including:

- EC2 instances
- S3 storage
- RDS databases
- Lambda functions

The dataset contains intentionally simulated cost variations to demonstrate anomaly detection and resource optimization capabilities.

**Important:** This is not connected to a real AWS billing account, Cost Explorer, or production cloud infrastructure. All displayed costs are generated for demonstration and testing purposes.

---

## AWS Serverless Configuration

The project includes an AWS SAM template for packaging the backend as a Lambda function.

The configuration uses:

- AWS Lambda
- API Gateway
- Python 3.12 runtime
- FastAPI
- Mangum adapter
- AWS SAM

The serverless configuration supports local Lambda emulation using SAM and Docker.

No AWS infrastructure is required for the local demonstration.

---

## Testing

The project has been tested locally for:

- Backend API startup
- Health endpoint response
- Cost analysis endpoint
- Synthetic data processing
- Anomaly detection output
- Resource utilization findings
- SAM template validation
- SAM build
- Local Lambda API emulation using Docker

### Local verification

The following endpoints were verified through the SAM local API:

```text
GET http://127.0.0.1:3000/health
GET http://127.0.0.1:3000/analyze
```

The local Lambda-compatible API successfully returned the analysis data.

---

## Limitations

- Uses simulated cloud usage data rather than real billing data.
- Does not connect to AWS Cost Explorer.
- Anomaly detection uses fixed thresholds rather than a trained machine-learning model.
- CPU utilization is evaluated using the generated dataset.
- Optimization recommendations are informational.
- No cloud resources are automatically modified.
- AWS deployment and production monitoring are not currently implemented.

---

## Future Improvements

- Integrate AWS Cost Explorer API.
- Support uploaded billing CSV files.
- Add configurable anomaly detection thresholds.
- Incorporate AWS CloudWatch metrics.
- Introduce intelligent cost forecasting.
- Add AI-powered architecture review and recommendation explanations.
- Add multi-account cloud cost monitoring.
- Implement historical anomaly tracking and alerts.
- Extend analysis to additional cloud services.
- Add automated evaluation of recommendations.

---

## Hackathon Context

Built as a prototype for the AWS Builder Center challenge:

**Can Your Agent Review Your Cloud Architecture?**

The project explores how cloud architecture and cost-analysis tools can help developers identify potential inefficiencies, improve cloud resource visibility, and make more informed architectural decisions.

---

## Disclaimer

CloudSpend Guard Lite is an educational and hackathon prototype. All current cost metrics and resource usage data are simulated and should not be interpreted as real AWS billing information or production recommendations.

---

## Author

**Fahad**

GitHub: [Fahad035](https://github.com/Fahad035)

---
