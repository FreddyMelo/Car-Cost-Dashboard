# Car Cost Dashboard

A web app I built to track vehicle ownership costs and fuel efficiency. Started as a simple calculator and evolved over several days into a more comprehensive dashboard with multiple features.

## What It Does

I built this to help me understand the true cost of owning my car beyond just gas. It calculates monthly fuel costs, tracks MPG against vehicle class averages, and lets you factor in insurance, maintenance, depreciation, and other expenses to get a complete picture of ownership costs.

## Features

### Core Functionality
- **Multiple Vehicle Tracking** - Add and manage multiple vehicles, switch between them easily
- **Weekly Miles Input** - Enter how much you drive per week
- **Gas Price Integration** - Pulls local gas prices via API (with intelligent fallback based on ZIP code)
- **Monthly Cost Calculation** - Automatically calculates monthly fuel costs based on your driving habits
- **Comprehensive Cost Tracking** - Track insurance, maintenance, registration, and depreciation costs
- **Total Cost of Ownership (TCO)** - See both monthly and annual total ownership costs

### Data Visualization
- **MPG Comparison Chart** - Visual comparison of your vehicle's MPG vs class average (compact, SUV, truck, etc.)
- **Cost Breakdown Chart** - Doughnut chart showing how your costs break down across different categories
- **Cost Trends Over Time** - Line chart tracking your costs over time to spot trends

### Data Management
- **Local Storage** - All data persists in browser local storage
- **History Tracking** - View your calculation history with timestamps
- **CSV Export** - Export all your vehicle data and history to CSV for backup or analysis

## Getting Started

### Try It Live:
Just open `index.html` in your browser - no build process needed. Or use the Github pages link (recommended)


## Development Notes

### Tech Stack
- **Vanilla JavaScript** - No frameworks, just plain JS
- **Chart.js** - For all the data visualizations
- **Local Storage API** - For data persistence
- **Modern CSS** - CSS Grid, Flexbox, CSS variables
- **Manrope Font** - Clean, modern typography

### Gas Price API

I integrated CollectAPI for real gas prices. It maps your ZIP code to a state and fetches current prices. There's a fallback system too that estimates prices based on ZIP code regions if the API fails.

**Note:** The API key is set to a placeholder in the code. If you want to use the real API, you'll need to:
1. Sign up at [CollectAPI](https://collectapi.com) and get a free API key
2. Replace `YOUR_API_KEY_HERE` in `app.js` (line ~323) with your actual key
3. Or just use the manual gas price input field - works fine without the API

### Project Structure

```
Car-Cost-Dashboard/
├── index.html      # Main HTML structure
├── styles.css      # All styling (minimal, modern design)
├── app.js          # All application logic
└── README.md       # This file
```

## Customization

### Vehicle Class Averages
The MPG averages are in the `VEHICLE_CLASS_AVERAGES` object in `app.js`. I based these on EPA 2024 data, but you can adjust them as needed.

### Styling
All colors, fonts, and spacing are defined as CSS variables in the `:root` selector in `styles.css`. Easy to customize the whole theme from there.

## What I Learned / Built

This project was a good learning experience. I started with just basic fuel cost calculation, then kept adding features over several days:

- Started with simple form inputs and basic calculations
- Added Chart.js for visualizations (MPG comparison, cost breakdown, trends) - took a bit to figure out the chart configs, especially the doughnut chart
- Implemented local storage for persistence - had to debug some data structure issues when I first added it
- Built out the multi-vehicle management system - this was fun to build, probably my favorite part
- Added comprehensive cost tracking (insurance, maintenance, etc.) - makes the calculations way more useful
- Created the export functionality - CSV export was straightforward once I got the data structure right
- Integrated CollectAPI for real gas prices - had to mess around with the response parsing a bit, their docs weren't super clear
- Refined the UI to be more minimal and modern - went through a few iterations on this, ended up removing a lot of the initial styling

## Future Enhancements (Maybe)

Some ideas I've thought about but haven't implemented yet:
- Backend API with database for multi-user support (would be cool but probably overkill)
- User authentication
- More advanced analytics and projections

## Browser Support

Works in all modern browsers. Needs:
- ES6+ JavaScript support
- Local Storage API
- CSS Grid
- Fetch API

## License

Free to use and modify however you want.
