# StakeNFT Module

This module handles NFT staking functionality with APY-based rewards.

## Setup

1. **Seed the stake options** (run once):
```bash
node src/modules/stakenft/seed/seedStakeOptions.js
```

This will populate the database with stake duration options (1h to 1 year) and their respective APY rates.

## API Endpoints

### POST /api/stakes
Create a new stake
- Body: `{ userId, nft, durationSec, apy }`

### GET /api/stakes/options
Get all available stake duration options

### GET /api/stakes/user/:userId
Get all stakes for a specific user

### POST /api/stakes/:id/claim
Claim a matured stake (must be completed)

### POST /api/stakes/:id/unstake
Unstake early (can be done anytime)

## Stake Options

| Duration | APY  |
|----------|------|
| 1 Hour   | 10%  |
| 2 Hours  | 12%  |
| 4 Hours  | 14%  |
| 8 Hours  | 16%  |
| 1 Day    | 18%  |
| 1 Week   | 20%  |
| 1 Month  | 22%  |
| 6 Months | 25%  |
| 1 Year   | 30%  |

## Reward Calculation

Uses discrete APY compounding formula:
```
reward = principal * ((1 + apy)^(elapsed/SECONDS_PER_YEAR) - 1)
```

Where:
- `principal` = 1 (default)
- `apy` = Annual Percentage Yield (e.g., 0.10 for 10%)
- `elapsed` = Time elapsed in seconds
- `SECONDS_PER_YEAR` = 31,536,000
