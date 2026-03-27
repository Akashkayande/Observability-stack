# 📊 End-to-End Kubernetes cluster & Application Monitoring using Prometheus, Grafana & Alertmanager

## 🚀 Project Overview

This project demonstrates a **production-style, end-to-end monitoring solution for a Kubernetes (EKS) cluster and applications** using **Prometheus, Grafana, and Alertmanager**.

The goal is to monitor:

* ✅ Kubernetes **cluster health** (nodes, pods, deployments, resources)
* ✅ **Application-level metrics** (HTTP requests, latency, error rate, CPU & memory)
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
<p align="center">
  <img src="images/output2.png" width="700"/>
</p>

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

* 🔥 **HighCpuUsage**

  * Triggers if average CPU > 50% for 5 minutes
* 🔄 **PodRestart**

  * Triggers if any pod restarts more than 2 times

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
