# PulseCheck Dashboard (Frontend)

PulseCheck is a modern, real-time Single Page Application (SPA) designed to visualise infrastructure health. It connects to the PulseCheck API to provide developers with a live, interactive dashboard that displays network latency, SSL certificate status, and historical incident ledgers in a sleek dark-mode interface.

## Core Features
* **Real-Time Data Visualization:** Dynamic, interactive latency charts powered by `recharts`.
* **Live Polling:** The dashboard automatically updates every 30 seconds without requiring page refreshes.
* **Responsive Design:** Fully fluid UI that scales perfectly from mobile phones to ultrawide desktop monitors using Tailwind CSS.
* **Secure Authentication:** JWT-based login and registration flow managed through React Context API.
* **Interactive Scenario Builder:** A built-in landing page demo that simulates server outages and latency spikes without requiring a user account.

## Tech Stack
* **Framework:** React 18, TypeScript, [Vite](https://vitejs.dev/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Charts:** [Recharts](https://recharts.org/)
* **Icons:** Lucide React
* **Routing & HTTP:** React Router DOM, Axios

## Links
* **Live Web App:** `https://pulse-chk.vercel.app`
* **Backend API Repo:** `https://github.com/yourusername/pulsecheck-backend` *(Add your backend repo link here)*

## How to Run Locally

**1. Clone the repository**
```bash
git clone https://github.com/Anish-xii/web_pullse-frontend.git
cd web_pullse-frontend
```


**2. Install dependencies**

```bash
npm install
```

**3. Configure Environment Variables**
Create a `.env` file in the root directory (next to `package.json`). You must use the `VITE_` prefix for React to read it.

```env
VITE_BACKEND_URL=http://localhost:8000
``` 
*(Note: Change this to your backendAPI URL if you want to test against production data).*

**4. Start the development server**

```bash
npm run dev
```

*The application will instantly start at `http://localhost:5173`.*

