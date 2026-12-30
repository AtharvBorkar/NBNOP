# Attendance System

A digital college attendance tracking system replacing manual roll call with QR code check-in, real-time analytics, and role-based access for students, instructors, and administrators.

## Features

- **QR Code Check-in**: Students scan codes displayed in classrooms for quick check-in
- **Manual Roll Call**: Traditional instructor-marked attendance with timestamping
- **Real-time Analytics**: Dashboards showing attendance percentages and trends
- **CSV/Excel Export**: Data export for reporting and accreditation
- **Role-Based Access**: Separate interfaces for students, instructors, and administrators
- **Responsive Design**: Works on desktop, mobile, and tablets
- **Attendance History**: Per-student and per-course tracking with historical data

## Tech Stack

- **Frontend**: React with Tailwind CSS
- **Backend**: Node.js with Express
- **Database**: PostgreSQL
- **Authentication**: JWT-based with optional SSO integration
- **QR Generation**: Server-side QR code generation

## Development Roadmap

### Phase 1: MVP (Weeks 1-10)
- Student/Instructor authentication
- Course enrollment management
- Manual attendance marking
- Basic attendance history
- CSV export functionality

### Phase 2: Enhanced UX (Weeks 11-14)
- QR code check-in system
- Photo roster for instructors
- Absence excuse submission
- Attendance percentage dashboard
- Email notifications

### Phase 3: Integration (Weeks 15-20)
- LMS integration (Canvas/Blackboard)
- Automated attendance scheduling
- SMS/email alerts at thresholds
- Reports dashboard with graphs

### Phase 4: Scale & Polish (Weeks 21-24)
- Performance optimization
- Multi-factor authentication
- Data retention policies
- Backup/recovery procedures
- User testing and feedback incorporation

## Project Structure

```
attendance-system/
├── src/                 # Source code
├── public/              # Public assets
├── docs/                # Documentation
├── scripts/             # Setup and utility scripts
├── .env.example         # Environment variables template
├── Dockerfile           # Container configuration
└── package.json         # Dependencies and scripts
```

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Configure your database connection and API keys

# Start development server
npm run dev

# Build for production
npm run build
```

## License

This project is licensed under the MIT License - see the LICENSE file for details.