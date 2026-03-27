# 🚀 End-to-End Production-Grade Logging on Amazon EKS using Loki Stack (Grafana, Loki, FluentBit)

This project demonstrates how to implement **end-to-end, production-level centralized logging** for an **Amazon EKS cluster and applications** using the **Loki Stack (Grafana, Loki, FluentBit)**.

The setup collects **all logs** from:

* Kubernetes system components
* Application workloads (MERN application)
* Pods and containers
* Ingress controllers

and stores them **securely and durably** using **Amazon S3**, making the solution **scalable, cost-effective, and production-ready**.

<p align="center">
  <img src="images/architecture.png" width="700"/>
</p>

---

## 🧠 Project Overview

### 🔍 Problem Statement

In Kubernetes environments:

* Logs are scattered across nodes
* Debugging production issues is difficult
* No centralized visibility exists by default
* Pod restarts cause log loss

### ✅ Solution

Implement a **centralized logging system** using:

* **FluentBit** – log collector || Run As DaemonSet
* **Loki** – log aggregation & storage
* **Grafana** – querying, visualization, and alerting
* **Amazon S3** – long-term, durable log storage

---

## 🧰 Prerequisites

Ensure the following tools are installed and configured:

* 🧰 **AWS CLI**
  [https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)

* ☸️ **kubectl**
  [https://kubernetes.io/docs/tasks/tools/](https://kubernetes.io/docs/tasks/tools/)

* 🚀 **eksctl**
  [https://eksctl.io/installation/](https://eksctl.io/installation/)

* ⛵ **Helm**
  [https://helm.sh/docs/intro/install/](https://helm.sh/docs/intro/install/)

---

## 🟢 Step 1: Create Amazon EKS Cluster

### Create EKS Control Plane

```bash
eksctl create cluster --name observability \
  --region us-east-1 \
  --zones us-east-1a,us-east-1b \
  --without-nodegroup
```

### Create Managed Node Group

```bash
eksctl create nodegroup \
  --cluster observability \
  --region us-east-1 \
  --name observability-ng-private \
  --node-type t3.medium \
  --nodes-min 2 \
  --nodes-max 3 \
  --node-volume-size 20
```

### Update kubeconfig

```bash
aws eks update-kubeconfig --name observability
```

---

## 🟣 Step 2: Deploy MERN Application on EKS

A **production-style MERN application** is deployed on the cluster.

📦 **Application Repository**
👉 [https://github.com/Akashkayande/mern-devsecops-eks](https://github.com/Akashkayande/mern-devsecops-eks)

This repository covers:

* Dockerizing MERN application
* Pushing images to Amazon ECR
* Kubernetes manifests / Helm charts
* Production deployment on EKS

Verify deployment:

```bash
kubectl get deployments -n mern-prod
```

<p align="center">
  <img src="images/output2.png" width="700"/>
</p>

<p align="center">
  <img src="images/website.png" width="700"/>
</p>

---

## 🔵 Step 3: Install Loki Stack (Grafana, Loki, FluentBit) Using Helm

### Create Namespace

```bash
kubectl create namespace logging
```

### Add Helm Repository

```bash
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update
```

### Install Loki Stack Using Helm

```bash
helm install loki-stack grafana/loki-stack \
  --namespace logging \
  -f values.yaml
```
### Install FluentBit Using Helm

```bash
helm install fluent-bit grafana/fluent-bit \
  --namespace logging \
  -f fluentbit-values.yaml
```
---
Verify installation:

```bash
kubectl get pods -n logging
```
<p align="center">
  <img src="images/logging-pods.png" width="700"/>
</p>
---

## 🔍 Loki Stack Components Explained

### 🔹 FluentBit

* Runs as a **DaemonSet**
* One pod per node
* Reads logs from:

  ```
  /var/log/pods/*
  /var/log/*
  ```
* Collects:

  * Application logs
  * Kubernetes system logs
  * Pod & container logs
  * Ingress logs
* Automatically attaches Kubernetes labels:

  * `namespace`
  * `pod`
  * `container`
  * `node`
  * `app`

* Also Fillter logs:
    Name kubernetes
    Match kube.*
    Merge_Log On
    Keep_Log Off

* Pushes logs to Loki

## 🔗 FluentBit → Loki Connection 

When installed via Helm:

* Loki service DNS is need to add in a fluentbit-values.yaml
* FluentBit automatically sends logs to Loki

---
### 🔹 Loki

* Receives logs from FluentBit
* Indexes metadata (labels)
* Stores log data
* Acts as the **central log backend**

---

### 🔹 Grafana

* Connects to Loki as a data source
* Uses **LogQL** for querying logs
* Provides log visualization, dashboards, and alerts


## 📊 Step 4: Access Grafana

There are **two recommended ways** to access  Grafana:

### 🟢 OPTION 1: Port-Forwarding (Fastest & Safest)

✅ Best for learning, demos, and local access

### 🔵 OPTION 2: Ingress + ALB / NGINX (Production-Grade)

✅ Used in real production environments with DNS, TLS, and authentication

👉 **For this project, we use OPTION 1 (Port-Forwarding)** to keep the setup simple and secure.

> ⚠️ If running on an EC2 instance or cloud VM, add `--address 0.0.0.0` to allow external access.

```bash
kubectl port-forward -n logging svc/loki-stack-grafana 3000:80
```

Open:

```
http://localhost:3000
```
<p align="center">
  <img src="images/grafana-auth.png" width="700"/>
</p>
---

### Login Credentials

* **Username:** admin
* **Password:**

```bash
kubectl get secret -n logging loki-stack-grafana \
-o jsonpath="{.data.admin-password}" | base64 -d
```

<p align="center">
  <img src="images/grafana-ui.png" width="700"/>
</p>


---

## 🔌 Loki as Grafana Data Source

Helm automatically configures Loki as a Grafana data source.

Manual setup (if needed):

1. ⚙️ Settings → Data Sources
2. Add Data Source → Loki
3. URL:

```
http://loki-stack:3100
```
<p align="center">
  <img src="images/data-source.png" width="700"/>
</p>
---

## 🔎 Step 5: Query Logs using LogQL

### All backend logs

```logql
{namespace="backend"}
```

### Error logs

```logql
{namespace="backend"} |= "error"
```

### Specific pod

```logql
{pod="backend-xxxx"}
```
---

<p align="center">
  <img src="images/logs.png" width="700"/>
</p>
---



## 🧩 Importance of Kubernetes Labels

Promtail attaches labels based on Kubernetes manifests.

Example:

```yaml
metadata:
  namespace: backend
  labels:
    app: backend
```

Better labels = easier filtering & faster debugging.

#### Filter using Kubernetes labels

```logql
{namespace="backend", app="backend"}
```
---

## 🧠 Structured Logging (Production Requirement)

### ❌ Unstructured Logging

```js
console.log("User login failed");
```

Problems:

* Plain text
* Hard to search
* No structure

---

### ✅ Structured Logging (JSON)

```json
{
  "level": "error",
  "service": "mern-backend",
  "message": "User login failed",
  "userId": "123",
  "ip": "10.0.0.1",
  "statusCode": 401
}
```

Loki works **best** with structured logs.

---

## 🟢 Node.js Structured Logging 

### Logger Setup

```js
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  base: {
    service: "backend",
    env: "prod"
  },
  timestamp: () => `,"time":"${new Date().toISOString()}"`
});
```

### Usage

```js
logger.error({
  event: "db_error",
  db: "mongo",
  query: "findUser"
});
```

---

## 🔄 Promtail Pipeline Stages (Log Parsing)

FluentBit parses JSON logs before sending to Loki.

```yaml
pipeline_stages:
  - json:
      expressions:
        level: level
        service: service
        event: event
        status_code: status_code
  - labels:
      level:
      service:
      event:
```


Query example:

```logql
{service="backend", event="db_error"}
```

---

## 💾 Problem: Loki Stores Logs Locally by Default

❌ Logs lost if Loki pod restarts
❌ Not production-safe

### ✅ Solution: Amazon S3 Backend

* Durable storage
* Low cost
* Unlimited scale

---

## ☁️ Step 6: Loki + Amazon S3 Integration

### 1️⃣ Create S3 Bucket

```
my-loki-prod-logs
```

### 2️⃣ Create IAM Policy for Loki

Allows Loki to read/write logs to S3.

```bash
aws iam create-policy \
  --policy-name LokiS3Policy \
  --policy-document file://loki-s3-policy.json
```

### 3️⃣ Use IRSA (IAM Role for Service Account)

* No AWS access keys
* Secure & recommended for EKS

### 4️⃣ Configure Loki to Store Logs in S3

* Logs and indexes stored in S3
* Retention policies applied
* Compactor cleans old logs automatically
- 🔗 [values.yaml](/logging/values.yaml)

---

## 🎯 Final Outcome

✔ Centralized logging for entire EKS cluster
✔ Application & system logs collected
✔ Structured, searchable logs
✔ Secure S3-backed storage
✔ Production-grade observability

---
## 🧑‍💻 Author

**Akash Kayande**
DevOps Engineer | AWS | Kubernetes | CI/CD | GitOps

---

## ⭐ If you like this project

Give it a ⭐ on GitHub and feel free to fork or raise issues!


