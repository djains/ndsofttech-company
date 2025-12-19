# AOSX Dashboard

A modern dashboard UI inspired by CryptoMiner design, built with React and Vite.

## Features

- **Dark Sidebar Navigation** with collapsible functionality
- **Dashboard Overview** with key metrics and statistics
- **Activity Chart** showing daily active users
- **Responsive Design** that works on all screen sizes
- **Navigation Sections**:
  - Dashboard (Overview)
  - Users (User management)
  - Stake (Staking activities)
  - Leaderboard (Rankings)
  - Rewards (Reward management)
  - Missions (Mission control)
  - Attack (Battle system)

## Tech Stack

- React 19.2.0
- Vite 7.2.4
- Recharts (for charts)
- Lucide React (for icons)
- CSS3 with modern features

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5174`

## Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx          # Navigation sidebar
│   ├── DashboardStats.jsx   # Statistics cards
│   ├── ActivityChart.jsx    # Daily activity chart
│   └── *.css               # Component styles
├── pages/
│   ├── Dashboard.jsx       # Main dashboard page
│   └── Dashboard.css       # Dashboard styles
├── App.jsx                 # Main app component
└── main.jsx               # Entry point
```

## Design Features

- **Modern UI**: Clean, professional design with proper spacing and typography
- **Dark Sidebar**: Inspired by modern admin dashboards
- **Interactive Elements**: Hover effects and smooth transitions
- **Responsive Layout**: Adapts to different screen sizes
- **Collapsible Sidebar**: Space-efficient navigation

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)