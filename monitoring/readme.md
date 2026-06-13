# 📊 End-to-End Kubernetes cluster & Application Monitoring using Prometheus, Grafana & Alertmanager

## 🚀 Project Overview

This project demonstrates a **production-style, end-to-end monitoring solution for a Kubernetes (EKS) cluster and applications** using **Prometheus, Grafana, and Alertmanager**.

The goal is to monitor:

* ✅ Kubernetes **cluster health** (nodes, pods, deployments, resources)
* ✅ **Application-level metrics** (HTTP requests, latency, error rate, CPU & memory)
* ✅ **SLI , SLO , Error Budget , Golden Signals** Monitoring
* ✅ **Proactive alerting** via email when predefined conditions are met

This setup follows **industry best practices** and uses the **kube-prometheus-stack Helm chart**.

---

## 🧱 High-Level Architecture

```
EKS Cluster
│
├── Sample MERN Application
│   └── Custom Metrics (/metrics)
│
├── Prometheus
│   ├── Node Exporter
│   ├── kube-state-metrics
│   └── ServiceMonitor (App Metrics)
│
├── Grafana
│   ├── Kubernetes Dashboards
│   └── Application Dashboards
│
└── Alertmanager
    └── Email Notifications (Gmail)
```

---

<p align="center">
  <img src="images/prometheus-architecture.gif" width="700"/>
</p>

## 🔧 Prerequisites

Before starting, ensure the following tools are installed and configured:

* 🧰 **AWS CLI** – Used to authenticate and interact with AWS services
  📘 Installation : [https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)

* ☸️ **kubectl** – Kubernetes command-line tool to interact with the cluster
  📘 Installation : [https://kubernetes.io/docs/tasks/tools/](https://kubernetes.io/docs/tasks/tools/)

* 🚀 **eksctl** – Simplifies EKS cluster and node group creation
  📘 Installation : [https://eksctl.io/installation/](https://eksctl.io/installation/)

* ⛵ **Helm** – Kubernetes package manager used to install monitoring stack
  📘 Installation : [https://helm.sh/docs/intro/install/](https://helm.sh/docs/intro/install/)

---

## 🟢 Step 1: Create EKS Cluster

### Create EKS Control Plane

```bash
eksctl create cluster --name=observability \
  --region=us-east-1 \
  --zones=us-east-1a,us-east-1b \
  --without-nodegroup
```

### Create Managed Node Group

```bash
eksctl create nodegroup --cluster=observability \
  --region=us-east-1 \
  --name=observability-ng-private \
  --node-type=t3.medium \
  --nodes-min=2 \
  --nodes-max=3 \
  --node-volume-size=20
```

### Update kubeconfig

```bash
aws eks update-kubeconfig --name observability
```

---

## 🟣 Step 2: Deploy Sample Application

In this project, we deploy a **production-style MERN application** on the EKS cluster.

📦 **Application Deployment Repository**
👉 [https://github.com/Akashkayande/mern-devsecops-eks.git](https://github.com/Akashkayande/mern-devsecops-eks.git)

> 🔎 **Refer to this repository** for detailed steps on:
>
> * Dockerizing the MERN application
> * Pushing images to Amazon ECR
> * Creating Kubernetes manifests / Helm charts
> * Deploying the application on EKS

Once deployed, ensure the application is up and running:

```bash
kubectl get deployments -n mern-prod
```
---
<p align="center">
  <img src="images/website.png" width="700"/>
</p>

---


### 📄 `custom_kube_prometheus_stack.yml`?

The `custom_kube_prometheus_stack.yml` file is used to **customize the default kube-prometheus-stack installation**.

This file allows us to:

* ✅ Enable / disable specific components
* ✅ Configure Prometheus scrape settings
* ✅ Configure Alertmanager behavior
* ✅ Customize Grafana 

> 🧠 **Why this matters:** In real-world environments, Helm default values are rarely sufficient. Custom values files are a best practice for maintainability and production readiness.

---

## 🔵 Step 3: Install Monitoring Stack

We use **kube-prometheus-stack**, which includes:

* 🧠 **Prometheus** – Metrics collection & storage
* 📊 **Grafana** – Visualization & dashboards
* 🚨 **Alertmanager** – Alert handling & notifications
* 🧲 **Node Exporter** – Node-level metrics
* 📦 **kube-state-metrics** – Kubernetes object metrics

### Add Helm Repository

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
```

### Deploy Monitoring Stack

```bash
kubectl create ns monitoring

helm install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring \
  -f custom_kube_prometheus_stack.yml
```

### Verify Installation

```bash
kubectl get pods -n monitoring
kubectl get svc -n monitoring
```

<p align="center">
  <img src="images/pods-svc.png" width="700"/>
</p>

---

## 🌐 Access Monitoring UIs

There are **two recommended ways** to access Prometheus, Grafana, and Alertmanager UIs:

### 🟢 OPTION 1: Port-Forwarding (Fastest & Safest)

✅ Best for learning, demos, and local access

### 🔵 OPTION 2: Ingress + ALB / NGINX (Production-Grade)

✅ Used in real production environments with DNS, TLS, and authentication

👉 **For this project, we use OPTION 1 (Port-Forwarding)** to keep the setup simple and secure.

> ⚠️ If running on an EC2 instance or cloud VM, add `--address 0.0.0.0` to allow external access.

---

### 🔐 Access Prometheus

```bash
kubectl port-forward svc/prometheus-operated -n monitoring 9090:9090
```

<p align="center">
  <img src="images/prometheus-ui.png" width="700"/>
</p>

---
### 🔐 Access Grafana

```bash
kubectl port-forward svc/monitoring-grafana -n monitoring 8080:80
```

#### 🔑 Grafana Login Credentials

```bash
kubectl get secret -n monitoring monitoring-grafana \
-o jsonpath="{.data.admin-password}" | base64 -d
```
* **Password:** Retrieved using the command above
* **Username:** `admin`

<p align="center">
  <img src="images/grafana-ui.png" width="700"/>
</p>
---
<p align="center">
  <img src="images/grafana-ui-dash.png" width="700"/>
</p>
---

### 🔐 Access Alertmanager

```bash
kubectl port-forward svc/alertmanager-operated -n monitoring 9093:9093
```
<p align="center">
  <img src="images/alert-manager.png" width="700"/>
</p>

---

## 📈 Cluster Monitoring Flow

1. **Node Exporter** exposes node-level metrics (CPU, memory, disk)
2. **kube-state-metrics** exposes Kubernetes resource metrics (pods, deployments, configmaps, secrets)
3. **Prometheus** scrapes metrics and stores them in a format **time-series database**
4. Metrics can be queried using **PromQL**
5. **PromQL** (Prometheus Query Language) is a powerful and flexible query language used to query data from Prometheus.

<p align="center">
  <img src="images/promQl.png" width="700"/>
</p>

---

> ⚠️ **Problem =>** Prometheus UI is good for querying,but representation of data is not too good & not ideal for visualization,
> ✅ **solution => Grafana** 

### 📈 Grafana is a powerful dashboard and visualization tool that integrates with Prometheus to provide rich, customizable visualizations of the metrics data.
---

## 📊 Grafana Dashboards (Cluster)
---
* Add **Prometheus as a data source** in Grafana
### 📌 Step 1:Custom Grafana Dashboard

* we create a **custom Grafana dashboard** to:

* Understand how PromQL works
* Learn how panels, queries, and visualizations are configured
---

<p align="center">
  <img src="images/creating-dashboard.png" width="700"/>
</p>
---
<p align="center">
  <img src="images/created-dashboard.png" width="600"/>
</p>
---


### 📌 Step 2: Import Prebuilt Grafana Dashboards

#### Grafana provides a wide range of built-in dashboards available on the Grafana website. These dashboards can be imported into Grafana using a dashboard ID. Each dashboard comes with predefined PromQL queries that fetch metrics from the Prometheus server and present them as clear, high-quality graphs and charts.

#### 📊 Kubernetes Cluster Monitoring Dashboard

* **Dashboard ID:** `1621`

This dashboard includes predefined **PromQL queries** and visualizes:

* Node CPU & memory usage
* Pod health and restarts
* Namespace-level resource consumption

---
<p align="center">
  <img src="images/dashboard.png" width="700"/>
</p>
---

## 🧩 Application-Level Monitoring

### Why Application Metrics?

* we also need to monitor applications running inside the cluster.
* HTTP request count
* Latency
* Error rate
* App CPU & memory usage of Application

* Cluster metrics are not enough. We also need:

* Custom Metrics: You can instrument your application to expose custom metrics that are relevant to your specific use case. 

---

## ⚙️ Expose Application Metrics (Node.js)

### Install Prometheus Client in Backend App

```bash
npm install prom-client
```

### Instrument Application

* Add `app-metrics.js` Code in Node.js backend
* Expose metrics at `/metrics`

> At this stage, metrics are exposed but **not scraped** by Prometheus

---

## 🔍 ServiceMonitor (Auto-Scraping)

To allow Prometheus to scrape application metrics:

```bash
kubectl apply -f serviceMonitor.yaml
```

### Result

* Prometheus automatically scrapes app metrics
* Metrics are stored in TSDB
* Accessible via PromQL
---
<p align="center">
  <img src="images/app-promQl.png" width="700"/>
</p>

## 📊 Grafana Dashboards (Application)

### Node.js Application Dashboard

* **Dashboard ID:** `22603`

This dashboard:

* Uses predefined PromQL queries
* Visualizes HTTP traffic, latency, errors, CPU & memory

---
<p align="center">
  <img src="images/app-dashboard.png" width="700"/>
</p>

---

## 📊 SLI , SLO , Error Budget , Golden Signal Monitoring & Alerting

### Service Level Indicator (SLI)
A quantitative metric used to measure service performance and reliability, such as request latency, availability, error rate, or throughput.

### Service Level Objective (SLO)
A target value or reliability goal for an SLI. Example: 99.9% API availability over a 30-day period,
Error Rate less than 1% over a 30-day period

### Error Budget
The acceptable amount of unreliability derived from the SLO. For a 99.9% SLO, the error budget is 0.1%, allowing 0.1% downtime while maintaining reliability.

### Golden Signals
The four key metrics used to monitor system health:

- **Latency** – Time taken to process requests.
- **Traffic** – Demand placed on the system (requests/sec).
- **Errors** – Rate of failed requests.
- **Saturation** – Resource utilization (CPU, memory, disk, etc.).

These metrics help SRE teams maintain service reliability, detect issues quickly, and make data-driven operational decisions.

---
## SLI & Golden Signals Monitoring

This dashboard monitors application reliability using SRE principles and Prometheus metrics visualized in Grafana.


### Availability SLI

Measures the percentage of successful requests.

**PromQL Query**

```promql
(
  sum(rate(http_requests_total{status!~"5.."}[5m]))
/
  sum(rate(http_requests_total[5m]))
) * 100
```

**Purpose**

* Tracks service availability.
* Used to calculate SLO compliance.
* Target example: 99.9% availability.

---

### Error Rate 

**PromQL Query**

```promql
sum(rate(http_requests_total{status=~"5.."}[5m]))
/
sum(rate(http_requests_total[5m]))
```

**Purpose**

* Measures failed requests.
* Helps identify application issues.

---

### Latency (95th Percentile)

**PromQL Query**

```promql
histogram_quantile(
  0.95,
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
)
```

**Purpose**

* Measures user experience.
* Tracks slow requests.

---

### 4. Traffic

**Query**

```promql
sum(rate(http_requests_total[5m]))
```

Measures requests per second (RPS).

---

### 5. Saturation

* We Already Implement In Cluster Monitoring

---

## Running Queries in Grafana

1. Open Grafana Dashboard.
2. Click **Add Panel** → **Add Visualization**.
3. Paste the PromQL query into the query editor.
4. Click **Run Query**.
5. Choose visualization type:

   * Time Series → Trends
   * Stat → Single KPI
   * Gauge → Utilization %
6. Save the dashboard.

These SLIs and Golden Signals provide visibility into application reliability, performance, user experience, and infrastructure health.

---
<p align="center">
  <img src="images/sli-golden-signals.jpeg" width="700"/>
</p>
---

# SLO & Error Budget

## What is an SLO?

A **Service Level Objective (SLO)** defines the reliability target for a service over a specific period.

**Example:**

* API Availability SLO = **99.5%**
* Measurement Window = **30 Days**

This means the API should be available for at least 99.5% of the time during a 30-day period.

---

## How to Define an SLO 

### SLI (Service Level Indicator)

Availability Percentage

```text
Availability = Successful Requests / Total Requests

Availability = 99%  (Acctual system Availability)
Error Rate = 1%
```

### SLO

```text
99.5% availability over 30 days (system Availability target)
0.5% error rate over 30 days (system error rate target)
```
---

## SLO Alerting

Alert when availability drops below the SLO target.

### Warning Alert 
- Availability < 99.7

```promql
(
  sum(rate(http_requests_total{status!~"5.."}[5m]))
/
  sum(rate(http_requests_total[5m]))
) * 100 < 99.7
```

### Critical Alert
- Availability < 99.5

```promql
(
  sum(rate(http_requests_total{status!~"5.."}[5m]))
/
  sum(rate(http_requests_total[5m]))
) * 100 < 99.5
```

[alerts.yml](/monitoring/alerts.yml)
[alerts.yml](/monitoring/alertmanagerconfig.yml)

---
## Error Budget & Burn Rate

### What is an Error Budget?

An Error Budget is the amount of unreliability a service can have while still meeting its SLO.

```text
SLO = 99.5%

Error Budget = 100% - 99.5%
             = 0.5%
```

This means the service can fail for up to **0.5%** of requests during the SLO window.

### Why Use Error Budgets?

* Balance reliability and feature delivery.
* Prevent excessive risk-taking.
* Measure whether service quality is degrading.

### Burn Rate

Burn Rate shows **how quickly the error budget is being consumed**.

```text
Burn Rate = Actual Error Rate / Allowed Error Rate
```

For a 99.5% SLO:

```text
Allowed Error Rate = 0.5%
```

Examples:

```text
Actual Error Rate = 0.5%  → Burn Rate = 1x
Actual Error Rate = 1.0%  → Burn Rate = 2x
Actual Error Rate = 5.0%  → Burn Rate = 10x
```

* Higher burn rates mean the error budget will be exhausted faster.

### Burn Rate Alerts

#### Warning (Budget burning too fast)

```promql
(
  rate(http_requests_total{status=~"5.."}[5m])
/
  rate(http_requests_total[5m])
) / 0.005 > 2
```

#### Critical (Budget at high risk)

```promql
(
  rate(http_requests_total{status=~"5.."}[5m])
/
  rate(http_requests_total[5m])
) / 0.005 > 10
```

### SRE Action

```text
Burn Rate < 1x   → Healthy
Burn Rate > 2x   → Warning
Burn Rate > 10x  → Critical
```

- When the error budget is exhausted, pause risky deployments and prioritize reliability improvements.

[alerts.yml](/monitoring/alerts.yml)
[alerts.yml](/monitoring/alertmanagerconfig.yml)
---

## 🚨 Alerting with Alertmanager (Email)

### Alerting Flow

```
Prometheus → Alert Rules → Alertmanager → Email Notification
```

### Email Setup (Gmail)

1. Create **Gmail App Password**
2. Store credentials in Kubernetes secret

```bash
kubectl apply -f email-secret.yml
```

### Alert Rules

Defined in `alerts.yml`

## Alerting Strategy

This project uses **Prometheus Alert Rules** to monitor infrastructure health, application reliability, and SLO compliance.

### Infrastructure Alerts

| Alert        | Severity | Description                                                            |
| ------------ | -------- | ---------------------------------------------------------------------- |
| HighCpuUsage | Warning  | Triggers when node CPU utilization exceeds 50% for 5 minutes.          |
| PodRestart   | Critical | Triggers when a container restarts more than 2 times within 5 minutes. |

### Availability SLO Alerts

**SLO Target:** 99.5% Availability

| Alert                   | Severity | Threshold                                    |
| ----------------------- | -------- | -------------------------------------------- |
| AvailabilitySLOWarning  | Warning  | Availability drops below 99.7%.              |
| AvailabilitySLOCritical | Critical | Availability drops below 99.5% (SLO breach). |

### Error Budget Burn Rate Alerts

**Error Budget:** 0.5% (99.5% SLO)

| Alert                       | Severity | Threshold                                              |
| --------------------------- | -------- | ------------------------------------------------------ |
| ErrorBudgetBurnRateWarning  | Warning  | Burn Rate > 2x (budget consumed faster than expected). |
| ErrorBudgetBurnRateCritical | Critical | Burn Rate > 10x (budget exhaustion risk).              |


```bash
kubectl apply -f alerts.yml
```

### Alertmanager Configuration

```bash
kubectl apply -f alertmanagerconfig.yml
```

> **alertmanagerconfig.yml**  are sent Alerts via email when conditions are met

---
<p align="center">
  <img src="images/email.png" width="700"/>
</p>
---

## ✅ Key Learnings & Outcomes

* End-to-end Kubernetes observability
* Industry-standard monitoring stack
* PromQL querying
* Dashboard-driven insights
* Proactive alerting & incident response

---

## 🏁 Conclusion

This project showcases a **complete, real-world Kubernetes monitoring solution** suitable for **production environments** and **DevOps/SRE portfolios**.

It demonstrates how to monitor infrastructure, applications, and alerts in a scalable and reliable way using **open-source CNCF tools**.

---
## 🧑‍💻 Author

**Akash Kayande**
DevOps Engineer | AWS | Kubernetes | CI/CD | GitOps

---

## ⭐ If you like this project

Give it a ⭐ on GitHub and feel free to fork or raise issues!
