# Fog vs. Cloud IoT Processing Simulator

An interactive web simulator that compares **cloud-only** and **fog-assisted** IoT data processing.

**Project topic:** Improving IoT Data Processing and Resource Efficiency through Fog Computing

**Live demo:** https://afrr1na.github.io/CLOUD-COMP-PROJECT/
**Repository:** https://github.com/afrr1na/CLOUD-COMP-PROJECT

---

## 1. Overview

IoT devices generate large volumes of data. Sending everything to a distant cloud increases delay and WAN bandwidth usage. Fog computing processes part of the data near the devices (edge), which reduces both.

This simulator lets users change the workload and instantly see the effect on four metrics:

| Metric | What it shows |
|---|---|
| Average Latency (ms) | Delay per message, fog vs. cloud |
| WAN Network Usage (MB) | Data sent over the wide-area network |
| Compute Utilization (%) | Load on fog and cloud nodes |
| Estimated Energy (Wh) | Estimated energy use (supports SDG 12.2) |

## 2. Features

- Five adjustable inputs: IoT devices, payload size, fog offload ratio, simulation duration, scenario preset
- Three scenario presets: Smart City, Healthcare Monitoring, Industrial IoT (IIoT)
- KPI cards with percentage improvement
- Two bar charts (Chart.js)
- Detailed comparison table with net change
- Run Simulation and Reset buttons
- Responsive layout

## 3. Inputs

| Input | Range | Default |
|---|---|---|
| IoT Devices | 10 to 1,000 | 100 |
| Payload per Message | 4 to 512 KB | 64 KB |
| Fog Offload Ratio | 0% to 100% | 70% |
| Simulation Duration | 1 to 60 min | 10 min |
| Scenario | Smart City / Healthcare / Industrial | Smart City |

## 4. Technology Stack

- HTML5, CSS3, JavaScript (vanilla)
- [Chart.js](https://www.chartjs.org/) (loaded from CDN)
- Git and GitHub for version control
- Deployment: GitHub Pages (live demo) and AWS EC2 with Nginx

## 5. Project Structure

```
CLOUD-COMP-PROJECT/
├── index.html   # page layout
├── style.css    # styling
├── apps.js      # simulation logic and charts
└── README.md
```

## 6. How to Run Locally

1. Clone the repository:
   ```
   git clone https://github.com/afrr1na/CLOUD-COMP-PROJECT.git
   ```
2. Open the folder and double-click `index.html` (an internet connection is needed for Chart.js).

## 7. Deployment

### GitHub Pages
1. Repository **Settings** > **Pages**
2. Source: **Deploy from a branch**, branch **main**, folder **/(root)**
3. Open `https://afrr1na.github.io/CLOUD-COMP-PROJECT/`

### AWS EC2 (Ubuntu + Nginx)
1. Launch an Ubuntu EC2 instance (t2.micro or t3.micro). Allow SSH (22) and HTTP (80) in the Security Group.
2. Connect with EC2 Instance Connect, then install the software:
   ```
   sudo apt update && sudo apt upgrade -y
   sudo apt install nginx git -y
   ```
3. Clone the repository and copy the files:
   ```
   git clone https://github.com/afrr1na/CLOUD-COMP-PROJECT.git
   cd CLOUD-COMP-PROJECT
   sudo mkdir -p /var/www/myapp
   sudo cp index.html style.css apps.js /var/www/myapp/
   ```
4. Create `/etc/nginx/sites-available/myapp`:
   ```
   server {
       listen 80;
       server_name _;
       root /var/www/myapp;
       index index.html;
       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```
5. Enable the site and restart Nginx:
   ```
   sudo rm /etc/nginx/sites-enabled/default
   sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```
6. Open `http://<EC2-PUBLIC-IP>`

EC2 URL: _add here after deployment_

## 8. Simulation Model

Let `n` = devices, `kb` = payload size, `offload` = fog offload ratio (0 to 1), `mins` = duration.

```
congestion    = 1 + (n / 1000) * 0.65
cloudLatency  = baseCloudMs * congestion + kb * 0.08
fogLatency    = (1 - offload) * cloudLatency
              + offload * (baseFogMs * (1 + (n / 1000) * 0.25) + kb * 0.02)

totalMsgs     = n * msgPerMin * mins
cloudNetMB    = totalMsgs * kb / 1024
fogNetMB      = totalMsgs * ((1 - offload) + offload * 0.2) * kb / 1024

cloudUtil     = min(98, 35 + (n / 1000) * 52 + (kb / 512) * 10)
fogUtil       = min(95, 28 + (n / 1000) * 44 * (0.6 + 0.4 * offload))

cloudEnergyWh = cloudNetMB * 0.045 * powerScale + (cloudUtil / 100) * 45 * (mins / 60)
fogEnergyWh   = fogNetMB   * 0.045 * powerScale + (fogUtil   / 100) * 26 * (mins / 60)
```

Scenario constants:

| Scenario | Base cloud latency | Base fog latency | Messages/min per device | Power scale |
|---|---|---|---|---|
| Smart City | 145 ms | 28 ms | 6 | 1.00 |
| Healthcare | 170 ms | 22 ms | 12 | 1.15 |
| Industrial | 155 ms | 25 ms | 10 | 1.10 |

**Example (defaults):** 6,000 packets, Cloud WAN 375 MB vs. Fog WAN 165 MB, Cloud latency 159.5 ms vs. Fog latency 68.8 ms.

## 9. Limitations

- This is a **simulation** based on simplified formulas and fixed constants, not real network or power measurements.
- Results show relative trends between fog and cloud, not exact real-world values.
- Chart.js is loaded from a CDN, so an internet connection is required.

## 10. Team

| Member | Role |
|---|---|
| Member 5 | Deployment and Testing (GitHub, cloud deployment, testing, technical documentation, article review) |
| _Add other members and roles_ | |

## 11. Sustainability

Supports **SDG 12.2** (sustainable management and efficient use of resources) by showing how fog computing can reduce bandwidth use and estimated energy consumption.
