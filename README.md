# MoysterCard Fare Calculator

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Build the project**:
   ```bash
   npm run build
   ```

3. **Start the demo server**:
   ```bash
   python3 -m http.server 8000
   ```

4. **Open in browser**: `http://localhost:8000/demo.html`

## Using the Demo

The demo lets you test the fare calculator with a simple web interface:

- **Add journeys**: Pick a day, time, and zones (1 or 2), then click "Add Journey"
- **View journeys**: See all your journeys in the table below
- **Delete journeys**: Click the "X" button to remove a journey
- **Calculate fare**: Click "Compute Total Fare" to see the total cost

## How It Works

### Peak Times
- **Weekdays**: 7:00-10:30 and 17:00-20:00
- **Weekends**: 9:00-11:00 and 18:00-22:00

### Fares
- **Zone 1-1**: Peak £30, Off-peak £25
- **Zone 2-2**: Peak £25, Off-peak £20  
- **Zone 1-2**: Peak £35, Off-peak £30

### Caps
- **Zone 1-1**: Daily £100, Weekly £500
- **Zone 2-2**: Daily £80, Weekly £400
- **Zone 1-2**: Daily £120, Weekly £600

## Development

Run tests:
```bash
npm test
```
# divine-moyster-card
