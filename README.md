# ScrumHub

ScrumHub is an advanced project management ecosystem designed to streamline agile workflows through intelligent automation and a premium user experience. Inspired by industry leaders like Jira, it integrates an AI-driven assistant to facilitate task creation, prioritization, and team collaboration in real-time.

## Objective

The primary objective of ScrumHub is to provide a seamless interface for engineering teams to manage complex projects without the overhead of traditional tools. By leveraging artificial intelligence and modern database architectures, ScrumHub transforms natural language commands into actionable project entities, ensuring that project management feels fluid and intuitive.

## Core Features

- Advanced Authentication: Secure user access through robust authentication protocols.
- Agile Boards: Dynamic Kanban-style boards with customizable columns for tracking task progression.
- Intelligent Assistant: A context-aware AI capable of processing natural language to manage tasks and projects.
- Automated Notifications: Priority-based email alerts to keep team members informed of critical deadlines.
- Real-time Dashboard: Comprehensive analytics and performance metrics for holistic project oversight.
- Responsive Design: A high-performance interface optimized for both desktop and mobile environments.

## Technical Stack

### Frontend
- Framework: React 19
- Build Tool: Vite
- Styling: Tailwind CSS
- Components: Radix UI
- Icons: Lucide React

### Backend
- Runtime: Node.js
- Framework: Express.js
- Database: Supabase (PostgreSQL)
- Persistence: MongoDB (Chat and History)
- Email Service: Nodemailer

## Directory Structure

```text
ScrumHub/
├── backend/            # API logic and server configuration
│   ├── config/         # Database and service initializers
│   ├── controllers/    # Business logic for projects and tasks
│   ├── models/         # Data schemas and database interactions
│   ├── routes/         # API endpoint definitions
│   └── services/       # AI integration and notification systems
├── src/                # React frontend source code
│   ├── components/     # Reusable UI components
│   ├── pages/          # Main application views
│   └── lib/            # API clients and utilities
├── public/             # Static assets
├── data/               # Local data backups
└── dist/               # Production build artifacts
```

## Installation and Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account and project
- MongoDB Atlas cluster (optional for chat history)

### Steps

1. Clone the repository and enter the directory:
   ```bash
   cd ScrumHub
   ```

2. Install the required dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a .env file in the root directory based on the following template:
   ```text
   PORT=3001
   SESSION_SECRET=your_secure_session_secret
   SUPABASE_URL=your_supabase_url
   SUPABASE_KEY=your_supabase_anon_key
   MONGODB_URI=your_mongodb_connection_string
   EMAIL_USER=your_email_address
   EMAIL_PASS=your_app_specific_password
   ```

4. Initialize the development environment:
   ```bash
   npm run dev
   ```

5. Access the application:
   - Development Server: http://localhost:5173
   - Backend API: http://localhost:3001

## Credentials for Testing

Default administrative access:
- Email: admin@proyecto.com
- Password: admin123

## AI Assistant Commands

The integrated assistant supports various commands in natural language:

- Creation: "crear tarea [titulo]" or "nuevo proyecto [nombre]"
- Assignment: "asignar a [usuario] #[ID_tarea]"
- Prioritization: "cambiar prioridad alta #[ID_tarea]"
- Scheduling: "fecha [DD/MM/YYYY] #[ID_tarea]"
- Discovery: "buscar [termino]"

## License

This project is maintained for educational and professional development purposes. All rights reserved.
