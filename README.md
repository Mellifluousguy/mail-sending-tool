# ✉️ SendLoom — Open Source Email Dispatch Studio

SendLoom is a fast, modern, open-source email personalization and bulk dispatch management studio. Designed for job applicants, recruiters, sales outreach, and creators to send highly personalized outreach emails with dynamic template placeholders, CSV management, PDF attachment handling, real-time SSE progress streaming, and strict DNS bounce validation.

![SendLoom Studio](frontend/public/sendloom.png)

---

## ✨ Features

- **🚀 Bulk Email Personalization**: Embed dynamic variables like `{CompanyName}`, `{Area}`, and `{TechStack}` directly into your subject lines and email body.
- **📊 CSV Recipient Importer**: Upload target lists from CSV files or add companies manually through an interactive table interface.
- **📎 Attachment Manager**: Upload and attach multi-file attachments (e.g., Resumes, Cover Letters, Portfolios).
- **⚡ Real-Time SSE Dispatch Tracking**: Live status stream updating sent, bounced, invalid, and cooldown countdowns in real time.
- **🛡️ DNS & Syntax Pre-Validation**: RFC-compliant email syntax checking and MX DNS domain verification to protect sender reputation.
- **🔐 Secure SMTP Configuration**: Supports Gmail App Passwords & custom SMTP servers directly from your browser.
- **☁️ Cloud & Local Ready**: Includes backend health checks and bootup handling for hosting on platforms like Render.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, TailwindCSS v4, Lucide React
- **Backend**: Python 3, Flask, Flask-CORS, Server-Sent Events (SSE)
- **Email Protocol**: Python `smtplib` & `email.message`

---

## 🚀 Quickstart: Running Locally

Follow these step-by-step instructions to get SendLoom running on your local machine.

### Prerequisites

Ensure you have the following installed:
- **Node.js** (v18 or higher) & `npm`
- **Python** (v3.9 or higher) & `pip`
- **Git**

---

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/SendLoom.git
cd SendLoom
```

---

### Step 2: Set Up & Run the Flask Backend

1. **Create a Python Virtual Environment**:
   ```bash
   # On macOS / Linux:
   python3 -m venv .venv
   source .venv/bin/activate

   # On Windows (PowerShell):
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   ```

2. **Install Backend Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Start the Flask Server**:
   ```bash
   python app.py
   ```
   > The backend API will start running at `http://127.0.0.1:5000`

---

### Step 3: Set Up & Run the React Frontend

Open a new terminal window/tab:

1. **Navigate to the frontend folder**:
   ```bash
   cd frontend
   ```

2. **Install Node dependencies**:
   ```bash
   npm install
   ```

3. **Start the Vite Development Server**:
   ```bash
   npm run dev
   ```
   > The frontend application will launch at `http://localhost:5173` (or the URL printed in your terminal).

---

## 🔑 Setting Up Gmail App Password for SMTP

To send emails using your Gmail account through SendLoom:

1. Enable **2-Step Verification** on your Google Account ([myaccount.google.com/security](https://myaccount.google.com/security)).
2. Search for **App Passwords** or navigate to `Google Account > Security > 2-Step Verification > App passwords`.
3. Create a new App Password (select app: *Mail*, device: *Other*).
4. Copy the generated **16-character password**.
5. Enter your Gmail address and this **App Password** in the **1. SMTP Setup** section of SendLoom.

---

## 📁 Project Structure

```text
SendLoom/
├── app.py                      # Flask API backend (SMTP, SSE, CSV, attachments)
├── requirements.txt            # Python dependencies
├── uploads/                    # Directory for uploaded attachment files
├── companies.csv               # Local storage for imported company CSVs
└── frontend/                   # React + Vite frontend application
    ├── public/                 # Static assets (logos, favicon)
    │   └── sendloom.png
    ├── src/
    │   ├── api/client.js       # Axios API client & backend health check
    │   ├── components/         # UI Components (Header, Sidebar, EmailComposer, etc.)
    │   ├── App.jsx             # Main Application Logic
    │   └── index.css           # Custom styles & TailwindCSS directives
    └── vite.config.js          # Vite config
```

---

## 💡 How to Use SendLoom

1. **Configure SMTP**: Enter your Sender Name, Email, and App Password in *Step 1: SMTP Setup*.
2. **Import CSV**: Upload a CSV file with columns like `CompanyName`, `Email`, `Area`, `TechStack`.
3. **Attach Files**: Upload your Resume or PDF files in *Step 3: Attachments*.
4. **Select Recipients**: Filter and toggle companies in *Step 4: Target Directory*.
5. **Compose & Dispatch**: Write your subject and body template using placeholders like `{CompanyName}`. Click **Dispatch Emails** to watch real-time delivery!

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more details.
