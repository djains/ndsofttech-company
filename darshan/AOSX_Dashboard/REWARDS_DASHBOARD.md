# Rewards Dashboard

## Overview
The Rewards Dashboard provides a comprehensive view of the AOSX daily rewards system, allowing administrators to monitor reward distributions, user claims, and system statistics.

## Features

### 📊 Statistics Overview
- **Total Claims**: Number of rewards claimed across all users
- **Active Users**: Total registered users and premium subscribers
- **Tokens Distributed**: Total AOSX tokens distributed through rewards
- **NFTs Distributed**: Number of NFT rewards given out

### 🎁 Rewards Configuration
- **Free Rewards**: 7-day cycle of free daily rewards
- **Premium Rewards**: Enhanced rewards for premium subscribers
- **Token Amounts**: Configurable token rewards per day
- **NFT Integration**: Random NFT distribution system

### 📋 Claims Management
- **Recent Claims**: Real-time view of user reward claims
- **Search & Filter**: Find specific users or reward types
- **Detailed Information**: User wallets, reward types, NFT details
- **Mobile Responsive**: Optimized for all device sizes

## Technical Implementation

### Frontend Components
- `RewardsPage.jsx`: Main dashboard component
- Responsive design with mobile-first approach
- Dark/light theme support
- Real-time data updates

### Backend API Endpoints
- `GET /api/rewards/stats`: Rewards statistics
- `GET /api/rewards/claims/recent`: Recent claims data
- `GET /api/rewards/master`: Reward configuration
- `GET /api/rewards/:walletId`: User-specific rewards

### Data Models
- **RewardsMaster**: Reward configuration (day, type, amounts)
- **RewardClaim**: User claim records
- **RewardUser**: User subscription status
- **RewardNFT**: Available NFT rewards

## Usage

1. Navigate to the "Rewards" section in the dashboard sidebar
2. View real-time statistics and recent activity
3. Use search and filters to find specific claims
4. Monitor reward distribution patterns
5. Track user engagement with the rewards system

## Development Notes

- Mock data is provided for development when backend is unavailable
- All API calls include error handling with fallback data
- Responsive design works on desktop, tablet, and mobile
- Consistent styling with the existing dashboard theme
- Loading states and skeletons for better UX

## Future Enhancements

- Export functionality for claims data
- Advanced analytics and charts
- Reward configuration management
- User reward history details
- Automated reward distribution monitoring