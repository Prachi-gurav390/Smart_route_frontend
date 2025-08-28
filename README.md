# SmartRoute Frontend

A modern, responsive React application for intelligent public transport route planning and optimization.

## 🚀 Features

- **Interactive Route Planning**: Search and plan optimal routes with real-time visualization
- **Multi-Modal Support**: Seamlessly plan routes using bus, metro, and walking
- **3 Optimization Modes**: Choose between fastest, cheapest, or fewest transfers
- **Interactive Maps**: Real-time route visualization with Leaflet maps
- **Responsive Design**: Optimized for desktop and mobile devices
- **Modern UI/UX**: Clean, intuitive interface with smooth animations

## 🛠️ Technology Stack

### Frontend Framework

- **React 18** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **React Router** for client-side routing
- **React Query (TanStack Query)** for API state management

### UI & Styling

- **Tailwind CSS** for utility-first styling
- **Lucide React** for consistent icons
- **Custom design system** with consistent spacing and colors

### Maps & Visualization

- **React Leaflet** for interactive maps
- **OpenStreetMap** tiles for map data
- **Custom markers** and route visualization

## 📦 Project Structure

```
src/
├── components/           # React components
│   ├── common/          # Shared components (Layout, ErrorBoundary)
│   ├── map/             # Map-related components
│   ├── route/           # Route planning components
│   └── search/          # Search and input components
├── hooks/               # Custom React hooks
├── services/            # API services and HTTP client
├── types/               # TypeScript type definitions
├── utils/               # Utility functions and helpers
├── App.tsx              # Main application component
└── main.tsx             # Application entry point
```

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ (recommended: 18.18.0 or higher)
- npm package manager

### Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## 🔧 Configuration

The application connects to the backend API at `http://localhost:8000/api/v1` by default.

## 🧪 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## 📱 Features

### Route Planning

- Enter start and destination locations
- Choose optimization preference (time, cost, transfers)
- View detailed route information

### Interactive Map

- Visual route display on map
- Start and end point markers
- Route summary overlay

---

**Built with modern web technologies for demonstrating full-stack development skills**
