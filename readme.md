# 🔭 End-to-End Production-Grade Observability on Amazon EKS

## 📌 Overview

This repository demonstrates a **complete, production-ready observability platform** for a cloud‑native application running on **Amazon EKS (Kubernetes)**. It unifies all **three pillars of observability** into a **single, cohesive system**:

| Pillar         | Tooling                              | Purpose                                |
| -------------- | ------------------------------------ | -------------------------------------- |
| **Monitoring** | Prometheus, Grafana, Alertmanager    | *Is the system healthy?*               |
| **Logging**    | Loki, Promtail, Grafana              | *What exactly happened?*               |
| **Tracing**    | OpenTelemetry, Jaeger, Elasticsearch | *Where did the problem occur and why?* |

This project mirrors **real-world, enterprise-grade observability architectures** used by SRE and DevOps teams to operate large-scale Kubernetes workloads.

---
<p align="center">
  <img src="architecture.png" width="700"/>
</p>
---

## 🎯 Why Observability Matters

In modern microservices architectures:

* Applications are distributed across **multiple services**
* Failures propagate across components
* Logs, metrics, and traces are generated in different places

Traditional monitoring alone is **not enough**.

### Observability Pillars Explained

| Signal      | Answers                        |
| ----------- | ------------------------------ |
| **Metrics** | Is something wrong?            |
| **Logs**    | What went wrong?               |
| **Traces**  | Where and why did it go wrong? |

👉 **Only when combined**, these signals provide full system visibility.

---

## 🏗️ High-Level Architecture

```
Client
  │
  ▼
Ingress / Load Balancer
  │
  ▼
Microservices (MERN Application)
  │
  ├─ Metrics  → Prometheus → Grafana → Alertmanager
  ├─ Logs     → Promtail → Loki → Grafana
  └─ Traces   → OpenTelemetry → Jaeger → Elasticsearch
```

---

## 🛠️ Technology Stack

* **Amazon EKS (Kubernetes)**
* **Prometheus** – Metrics collection
* **Grafana** – Visualization (metrics + logs)
* **Alertmanager** – Alerting & notifications
* **Loki** – Log aggregation
* **Promtail** – Log collection
* **OpenTelemetry** – Tracing instrumentation
* **Jaeger** – Distributed tracing backend
* **Elasticsearch** – Persistent trace storage
* **Amazon S3** – Durable log storage
* **IAM + IRSA + OIDC** – Secure AWS access
* **Helm** – Kubernetes package management

---

## 🔧 Prerequisites

Ensure the following tools are installed:

* **AWS CLI**
* **kubectl**
* **eksctl**
* **Helm**

---

## 🚀 Step 1: Create Amazon EKS Cluster

```bash
eksctl create cluster --name observability \
  --region us-east-1 \
  --zones us-east-1a,us-east-1b \
  --without-nodegroup
```

```bash
eksctl create nodegroup --cluster observability \
  --region us-east-1 \
  --name observability-worker \
  --node-type t3.medium \
  --nodes-min 2 \
  --nodes-max 3
```

```bash
aws eks update-kubeconfig --name observability
```

---

## 🟣 Step 2: Deploy Sample MERN Application

A production-style MERN application is deployed on EKS.

🔗 Application Repository:
[https://github.com/Akashkayande/mern-devsecops-eks](https://github.com/Akashkayande/mern-devsecops-eks)

This application is instrumented for:

* Prometheus metrics (`/metrics`)
* Structured JSON logging
* OpenTelemetry tracing

---

## 📊 Monitoring (Metrics)

### Components

* **Prometheus** – Metric scraping & storage
* **Node Exporter** – Node-level metrics
* **kube-state-metrics** – Kubernetes object metrics
* **Grafana** – Dashboards
* **Alertmanager** – Alerts (Email)

### Installation

```bash
kubectl create namespace monitoring

helm install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring \
  -f monitoring/custom_kube_prometheus_stack.yml
```

### Key Capabilities

* Cluster health monitoring
* Application-level metrics
* PromQL querying
* Grafana dashboards
* Proactive alerting via email

---

## 📜 Logging (Logs)

### Logging Flow

```
Pods → Promtail → Loki → Grafana
```

### Highlights

* Centralized logging for entire EKS cluster
* Automatic Kubernetes label enrichment
* Structured JSON logs
* LogQL querying
* Long-term storage in **Amazon S3**

### Loki Installation

```bash
kubectl create namespace logging

helm install loki-stack grafana/loki-stack \
  --namespace logging \
  --set grafana.enabled=true \
  --set promtail.enabled=true \
  -f logging/values.yaml
```

---

## 🔍 Tracing (Distributed Tracing)

### Tracing Flow

```
Client → Service A → Service B → DB
        │             │
        └── Spans → OpenTelemetry → Jaeger → Elasticsearch
```

### Why Tracing?

* Identify slow services
* Detect bottlenecks
* Debug multi-service failures
* Understand service dependencies

### Jaeger Installation

```bash
kubectl create namespace tracing

helm install jaeger jaegertracing/jaeger \
  -n tracing \
  -f tracing/jaeger-values.yaml
```

### Storage Backend

* **Elasticsearch** with EBS-backed persistent volumes
* Secure access via IAM + IRSA

---

## 🎯 Final Outcome

✔ Full observability for Kubernetes workloads
✔ Metrics, logs, and traces in one ecosystem
✔ Production-grade, secure, and scalable setup
✔ Real-world DevOps & SRE implementation

---

## 🧠 Key Learnings

* Observability requires **all three pillars**
* Prometheus + Grafana for metrics
* Loki for cost-effective logging
* OpenTelemetry + Jaeger for tracing
* AWS-native security best practices

---

## 🏁 Conclusion

This repository showcases a **complete observability platform** built using **CNCF and AWS best practices**. It reflects how modern production systems are monitored, debugged, and operated at scale.
---

## 🧑‍💻 Author

**Akash Kayande**
DevOps Engineer | AWS | Kubernetes | Observability | CI/CD | GitOps

---

## ⭐ Support

If you found this project useful:

* ⭐ Star the repository
* 🍴 Fork and experiment
* 🐛 Raise issues or improvements
