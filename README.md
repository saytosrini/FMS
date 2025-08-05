# Falcon Manufacturing Shop Floor Management System

A tablet-optimized web application for capturing and managing manufacturing shop floor data, built for Falcon Mechanical Services.

## Features

- **Real-time Job Tracking**: Monitor active jobs and their progress through different machining levels
- **Multi-level Machining Process**: Track jobs through 4 stages: Roughing, Semi-finishing, Finishing, and Inspection
- **Machine Management**: Monitor machine status and availability
- **Barcode Scanning**: Quick job identification and lookup
- **Production Reports**: Export data as CSV/Excel with date filtering
- **Touch-Optimized Interface**: Designed specifically for tablet and iPad use
- **Data Export**: Export job data to CSV or JSON formats

## Tech Stack

- **Frontend**: React 18 + TypeScript, Vite, Tailwind CSS, Shadcn/UI
- **Backend**: Node.js + Express.js, TypeScript
- **Database**: In-memory storage (easily configurable for PostgreSQL)
- **State Management**: TanStack Query (React Query)
- **Routing**: Wouter

## Local Development Setup

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd falcon-manufacturing-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Access the application**
   - Open your browser and navigate to `http://localhost:5000`
   - For tablet testing, use your device's browser with your computer's IP address: `http://YOUR_IP:5000`

### Available Scripts

- `npm run dev` - Start development server (both frontend and backend)
- `npm run build` - Build the application for production
- `npm run start` - Start production server

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components (Dashboard, Reports)
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utility functions and API client
├── server/                 # Backend Express application
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes
│   ├── storage.ts          # Data storage layer
│   └── vite.ts             # Vite development middleware
├── shared/                 # Shared TypeScript schemas
└── package.json            # Dependencies and scripts
```

## Usage Guide

### Creating a New Job

1. Click "Start New Job" on the dashboard
2. Enter job details:
   - Job ID (can be scanned via barcode)
   - Description
   - Select machine
   - Set priority level
   - Estimated completion time
3. Click "Create Job" to add to the queue

### Managing Jobs

- **Start Job**: Click "Start Job" to begin machining process
- **Complete Level**: Click "Complete Level" to advance to next machining stage
- **Track Progress**: View real-time progress through the 4 machining levels

### Exporting Data

1. Navigate to the Reports page
2. Set date range (optional)
3. Choose export format (CSV or JSON)
4. Click export to download the file

### Barcode Scanning

1. Click "Scan Job Code" on the dashboard
2. Use device camera to scan barcode (requires HTTPS in production)
3. Or manually enter job ID to search

## API Endpoints

- `GET /api/stats` - Dashboard statistics
- `GET /api/jobs` - All jobs
- `GET /api/jobs/active` - Active jobs only
- `GET /api/jobs/queued` - Queued jobs only
- `POST /api/jobs` - Create new job
- `POST /api/jobs/:id/start` - Start a job
- `POST /api/jobs/:id/complete-level` - Complete current machining level
- `GET /api/machines` - All machines
- `GET /api/export/jobs` - Export jobs data

## Configuration

### Database Setup (Optional)

The application uses in-memory storage by default. To use PostgreSQL:

1. Set up a PostgreSQL database
2. Update the database configuration in `drizzle.config.ts`
3. Set the `DATABASE_URL` environment variable
4. Replace `MemStorage` with database implementation in `server/storage.ts`

### Environment Variables

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=your_postgresql_connection_string (optional)
```

## Tablet Optimization Features

- Large touch targets (minimum 48px)
- High contrast colors for industrial environments
- Touch feedback animations
- Responsive design optimized for 10-12 inch tablets
- Easy-to-read fonts and spacing
- Gesture-friendly interface

## Production Deployment

### Using Replit

The application is configured for Replit deployment:

1. Import the project to Replit
2. Replit will automatically install dependencies
3. Click "Run" to start the application
4. Use the provided URL to access your app

### Manual Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Start the production server:
   ```bash
   npm start
   ```

3. Configure your web server to serve the application on your desired domain

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the port in `server/index.ts` or set `PORT` environment variable
2. **API 404 errors**: Ensure the server is running on the correct port
3. **Touch targets too small**: Verify CSS classes include `large-touch-target`
4. **Camera not working**: Barcode scanning requires HTTPS in production

### Getting Help

- Check browser console for any JavaScript errors
- Verify all dependencies are installed with `npm install`
- Ensure Node.js version is 18 or higher

## License

This project is proprietary software developed for Falcon Mechanical Services.