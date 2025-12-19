# Premium Leaderboard Feature

## Overview
A modern, high-fantasy leaderboard UI for the AOSX Dashboard with premium animations, glowing effects, and mystical design elements.

## Features

### 🏆 **Three Leaderboard Categories**
- **Tokens**: Total tokens earned across all activities
- **Stakes**: Total staked amounts (unclaimed stakes)
- **NFTs**: Total NFTs collected from various sources

### 🎨 **Premium Design Elements**
- **High-fantasy theme** with mystical particles and glowing effects
- **Blue-gold color palette** with premium gradients
- **Animated podium** for top 3 winners with floating effects
- **Glowing borders** and text shadows for premium feel
- **Backdrop blur effects** for modern glass morphism

### ✨ **Advanced Animations**
- **Staggered entrance animations** for smooth loading
- **Floating podium effects** for top winners
- **Sparkle particles** scattered across the background
- **Hover animations** with scale and glow effects
- **Category transition animations** for smooth switching

### 🏅 **Podium System**
- **1st Place**: Gold podium with crown icon, enhanced glow effects
- **2nd Place**: Silver podium with premium silver gradient
- **3rd Place**: Bronze podium with warm bronze tones
- **Rank 4+**: Elegant list cards with rank indicators

## API Integration

### Backend Endpoints
```javascript
// Tokens Leaderboard
GET /api/leaderboard/tokens

// Stakes Leaderboard  
GET /api/leaderboard/stake-amounts

// NFTs Leaderboard
GET /api/leaderboard/nfts
```

### Response Format
```javascript
{
  "success": true,
  "count": 10,
  "message": "Leaderboard fetched successfully",
  "data": [
    {
      "name": "Player Name",
      "walletId": "wallet123",
      "totalTokens": 1234.56,      // For tokens endpoint
      "totalStakedAmount": 567.89, // For stakes endpoint
      "totalNFTs": 15              // For NFTs endpoint
    }
  ]
}
```

## File Structure

```
AOSX_Dashboard/
├── src/
│   ├── components/
│   │   ├── PremiumLeaderboard.jsx     # Main leaderboard component
│   │   └── PremiumLeaderboard.css     # Custom animations & effects
│   ├── services/
│   │   └── leaderboardService.js      # API service functions
│   ├── pages/
│   │   └── LeaderboardPage.jsx        # Page wrapper component
│   └── config/
│       └── api.js                     # API configuration (updated)
```

## Usage

### In Dashboard
The leaderboard is integrated into the main dashboard navigation. Click on "Leaderboard" in the sidebar to access the premium leaderboard interface.

### Standalone Usage
```jsx
import PremiumLeaderboard from '../components/PremiumLeaderboard';

function MyPage() {
  return <PremiumLeaderboard />;
}
```

## Customization

### Colors & Themes
Modify the gradient colors in `PremiumLeaderboard.jsx`:
```javascript
const categories = [
  {
    id: 'tokens',
    color: 'from-yellow-400 to-amber-600',  // Change these gradients
    bgColor: 'bg-gradient-to-br from-yellow-500/20 to-amber-600/20',
    borderColor: 'border-yellow-400/50'
  }
];
```

### Animations
Customize animations in `PremiumLeaderboard.css`:
```css
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}
```

## Performance Features

- **Optimized API calls**: Single fetch on mount, cached data for category switching
- **Staggered animations**: Prevents overwhelming visual effects
- **Responsive design**: Works on all screen sizes
- **Error handling**: Graceful fallbacks for API failures
- **Loading states**: Premium loading animations

## Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Dependencies

- React 19+
- Tailwind CSS 3.4+
- Lucide React (icons)
- Axios (API calls)

## Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
```

## Future Enhancements

- [ ] Real-time updates with WebSocket
- [ ] User profile integration
- [ ] Achievement badges
- [ ] Historical ranking charts
- [ ] Export leaderboard data
- [ ] Mobile-optimized animations