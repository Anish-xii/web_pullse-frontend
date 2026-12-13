# PulseCheck — Website Uptime & SSL Monitoring Dashboard

PulseCheck is a lightweight web dashboard that lets you track website uptime, response times, and SSL certificate expiration dates in one place. It connects to the PulseCheck FastAPI backend to display live status badges, interactive latency charts, and downtime incident logs—refreshing automatically in the background without page reloads.

### Who is this for?
* **Solo developers & indie hackers:** Catch outages before users do, and keep free-tier cloud servers (like Render or Railway) warm so they don't spin down from inactivity.
* **Freelancers & small teams:** Monitor multiple client sites, response latency, and SSL renewal deadlines from a single dashboard.

---

## Live Links & Demo Access

* **Live Dashboard:** [https://pulse-chk.vercel.app](https://pulse-chk.vercel.app)
* **Backend API Repo:** [https://github.com/Anish-xii/backend-fastapi](https://github.com/Anish-xii/backend-fastapi)
* **Interactive API Docs (Swagger):** [https://pulsecheck-api-nmv6.onrender.com/docs](https://pulsecheck-api-nmv6.onrender.com/docs)

> **Quick Demo Login** *(use these credentials on the live dashboard to explore pre-configured monitors without signing up)*:
> * **Email:** `demo@pulsecheck.dev`
> * **Password:** `superNot_strong1221@`

---

## Preview

<img width="1440" height="900" alt="PulseCheck Desktop Dashboard" src="https://github.com/user-attachments/assets/0f539067-99d8-4d99-a48c-326a09177755" />

<p align="center">
  <img src="https://github.com/user-attachments/assets/4363c7c9-4a36-422c-a87e-12452a0e3e22" width="32%" alt="Mobile View 1" />
  <img src="https://github.com/user-attachments/assets/3a521160-ce7d-4666-8974-1383d7d7f06d" width="32%" alt="Mobile View 2" />
  <img src="https://github.com/user-attachments/assets/e15269bd-13b9-46f6-9c04-412ed6834a89" width="32%" alt="Mobile View 3" />
</p>

---

## What It Does

* **Live Auto-Refreshing Dashboard:** Polls the backend API every 30 seconds so status changes (`UP` / `DOWN`), latency metrics, and incident updates appear automatically.
* **Interactive Latency Charts:** Visualizes 24-hour response trends and 7-day average performance using `Recharts` with hover tooltips and selectable time windows.
* **SSL & Incident Visibility:** Displays SSL certificate health (`SSL Secure` / expiry countdown) alongside a chronological incident ledger showing root causes (e.g., `502`, `Connection Timeout`) and downtime duration.
* **Interactive Landing Page Simulator:** Lets first-time visitors test simulated server outages and latency spikes directly on the landing page before creating an account.
* **JWT Authentication & Responsive UI:** Handles login, registration, and password updates via React Context and Axios in a dark-mode layout built with Tailwind CSS.

---

## Tech Stack

* **Framework:** React 18, TypeScript, [Vite](https://vitejs.dev/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Charts & Icons:** [Recharts](https://recharts.org/), Lucide React
* **Routing & HTTP:** React Router DOM, Axios

---

## Running Locally

**1. Clone the repository**
```bash
git clone [https://github.com/Anish-xii/web_pullse-frontend.git](https://github.com/Anish-xii/web_pullse-frontend.git)
cd web_pullse-frontend

```

**2. Install dependencies**

```bash
npm install

```

**3. Create a `.env` file in the project root (next to `package.json`)**

```env
VITE_BACKEND_URL=http://localhost:8000

```

*(Change this to `https://pulsecheck-api-nmv6.onrender.com` if you want to run the frontend locally against the live production API).*

**4. Start the development server**

```bash
npm run dev

```

Once running, open `http://localhost:5173` in your browser.

