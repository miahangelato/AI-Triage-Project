# StrataFlow AI - Intelligent Triage & Response System

## Project Overview
StrataFlow AI is a production-ready prototype designed for **Strata Management Consultants** to automate the high-volume intake of client enquiries. It utilizes Google's **Gemini 3 Flash Preview** model to categorize, prioritize, and draft responses for incoming requests, significantly reducing manual administrative overhead.

## 🛠 Tech Stack & Why We Used It
*   **React 18 & Vite**: Chosen for high performance and a modern development experience. Vite's tooling ensures that the application is optimized for fast loading and smooth transitions.
*   **Tailwind CSS**: Used to create a distinctive, polished enterprise UI. It allows for rapid styling while maintaining a consistent design system across the dashboard and portal.
*   **Firebase Firestore**: Our "Source of Truth." We chose a NoSQL real-time database because property management is collaborative. When one agent updates a status or forwards an enquiry, the entire team sees the change instantly.
*   **Firebase Auth**: Provides secure Google-based authentication for staff members, ensuring client data is only accessible to authorized personnel.
*   **Gemini 3 Flash Preview**: The intelligence layer. It handles complex natural language understanding (NLU) tasks like sentiment detection and contextual response drafting in milliseconds.

## 🏗 Architecture Flow
1.  **Submission**: Client submits a form via the Public Portal.
2.  **Analysis**: The request triggers the Gemini API, which returns a structured JSON object containing Category, Urgency, Sentiment, reasoning, and a professional Response Draft.
3.  **Persistence**: The enquiry and its AI-generated metadata are stored in Firestore.
4.  **Live Dashboard**: The Staff Dashboard listens for real-time updates and displays the new enquiry with visual priority flags.
5.  **Action**: Staff members review the AI draft, refine it if necessary, and either forward it to a specific department or send the response directly.

## 🚀 Core Features
- **AI-Powered Triage**: Automatically classifies enquiries into functional categories (Maintenance, Finance, Legal, etc.).
- **Urgency Detection**: Identifies emergency situations (e.g., water leaks) and flags them for immediate action.
- **Human-in-the-Loop**: A sophisticated editor allows staff to modify AI drafts before they reach the client.
- **Departmental Forwarding**: One-click routing to specialized teams with status tracking.
- **Real-time Analytics**: Live density monitoring of current enquiry queues across the building portfolio.

## ⚙️ Setup & Running
### Prerequisites
- Node.js (v18 or higher)
- A Firebase Project (Firestore and Google Auth enabled)
- A Gemini API Key from Google AI Studio

### Installation
1.  **Clone the repository**.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Configure Environment**:
    Create a `.env` file (or set in your hosting provider) with:
    ```env
    GEMINI_API_KEY=your_key_here
    ```
4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

### Usage
- **Public Portal**: Accessible at `/` for residents to log issues.
- **Staff Dashboard**: Accessible by clicking "Staff Login" to enter the administrative environment.
