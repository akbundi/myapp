# ParkEasy - Smart Parking Management System

## Overview
ParkEasy is a comprehensive mobile-first parking prediction and booking system that helps users find and pre-book parking slots while reducing wait times and improving urban mobility.

## Features

### For Users:
- **Real-time Parking Discovery**: Find nearby parking lots with GPS-based location
- **AI/ML Predictions**: View availability predictions based on historical occupancy data
- **Pre-booking System**: Reserve parking slots in advance
- **Payment Integration**: Razorpay-ready payment system
- **Booking Management**: View, manage, and cancel bookings
- **Distance Calculation**: See exactly how far parking lots are from your location

### For Operators:
- **Parking Lot Management**: Add and manage multiple parking locations
- **Real-time Updates**: Update available slots instantly
- **Dashboard Analytics**: View occupancy statistics and predictions
- **Historical Data Tracking**: System learns patterns for better predictions

## Tech Stack

### Frontend (Mobile App):
- **Framework**: Expo (React Native)
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Context API
- **HTTP Client**: Axios
- **UI**: Native React Native components
- **Location Services**: Expo Location
- **Storage**: AsyncStorage

### Backend:
- **Framework**: FastAPI (Python)
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Payment**: Razorpay integration (ready)

## Project Structure

```
/app
├── backend/
│   ├── server.py           # Main FastAPI server with all endpoints
│   ├── .env                # Environment variables
│   └── requirements.txt    # Python dependencies
│
├── frontend/
│   ├── app/
│   │   ├── (auth)/        # Authentication screens
│   │   │   ├── welcome.tsx
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   ├── (user)/        # User flow screens
│   │   │   ├── map.tsx    # Find parking
│   │   │   ├── bookings.tsx
│   │   │   └── profile.tsx
│   │   ├── (operator)/    # Operator flow screens
│   │   │   ├── dashboard.tsx
│   │   │   ├── manage.tsx
│   │   │   └── profile.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── _layout.tsx    # Root layout
│   │   └── index.tsx      # Entry point
│   ├── .env               # Frontend environment variables
│   └── package.json       # Node dependencies
```

## API Endpoints

### Authentication:
- `POST /api/auth/register` - Register new user/operator
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile

### Parking Lots (Operator):
- `POST /api/parking-lots` - Create parking lot
- `GET /api/parking-lots/my-lots` - Get operator's parking lots
- `PUT /api/parking-lots/{lot_id}/availability` - Update availability
- `GET /api/parking-lots/{lot_id}` - Get parking lot details

### Parking Discovery (User):
- `GET /api/parking-lots/nearby?lat={lat}&lng={lng}` - Find nearby parking with predictions

### Bookings:
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - Get user's bookings
- `PUT /api/bookings/{booking_id}/cancel` - Cancel booking

### Payments:
- `GET /api/config/razorpay` - Check Razorpay configuration
- `POST /api/payments/create-order` - Create payment order
- `POST /api/payments/verify` - Verify payment

## Setup Instructions

### Prerequisites:
- Node.js and Yarn
- Python 3.11+
- MongoDB

### Backend Setup:
1. Navigate to backend directory:
   ```bash
   cd /app/backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Update `.env` file with your credentials:
   ```
   MONGO_URL="mongodb://localhost:27017"
   DB_NAME="parkeasy_db"
   JWT_SECRET="your-strong-secret-key"
   RAZORPAY_KEY_ID="your_razorpay_key_id"      # Add after testing
   RAZORPAY_KEY_SECRET="your_razorpay_secret"   # Add after testing
   ```

4. Start the server:
   ```bash
   uvicorn server:app --host 0.0.0.0 --port 8001 --reload
   ```

### Frontend Setup:
1. Navigate to frontend directory:
   ```bash
   cd /app/frontend
   ```

2. Install dependencies:
   ```bash
   yarn install
   ```

3. Start Expo:
   ```bash
   yarn start
   ```

4. Scan QR code with Expo Go app on your mobile device

## Razorpay Payment Integration

### Steps to Enable Payments:

1. **Get Razorpay Account**:
   - Sign up at https://razorpay.com/
   - Get your API keys from Dashboard

2. **Add Website URL**:
   - Use your Emergent preview URL: `https://parkeasy-1.preview.emergentagent.com`
   - Add this in Razorpay Dashboard settings

3. **Update Backend .env**:
   ```
   RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxxx"
   RAZORPAY_KEY_SECRET="xxxxxxxxxxxxxxxxxxxxx"
   ```

4. **Restart Backend**:
   ```bash
   sudo supervisorctl restart backend
   ```

## Key Features Explained

### 1. **AI/ML-Based Predictions**
The system tracks historical occupancy data for each parking lot:
- Records occupancy percentage by hour and day of week
- Calculates average occupancy for similar time slots
- Provides confidence levels (high/medium/low) based on data points
- Shows messages like "Usually 80% full at this time"

### 2. **Geospatial Queries**
- Uses Haversine formula to calculate distances
- Sorts parking lots by proximity
- Shows distance in kilometers

### 3. **Real-time Availability**
- Operators can update slot availability instantly
- Automatic slot reservation when bookings are made
- Automatic slot release when bookings are cancelled

### 4. **Role-based Access Control**
- JWT tokens with role information
- Separate flows for users and operators
- Protected endpoints with authentication middleware

## Testing the App

### As a User:
1. Register with role = "user"
2. Allow location permissions
3. Browse nearby parking lots
4. View predictions and availability
5. Create a booking
6. View and manage bookings

### As an Operator:
1. Register with role = "operator"
2. Add parking lots with location
3. Set pricing and amenities
4. Update availability
5. View dashboard analytics

## Preview URLs

- **Web Preview**: https://parkeasy-1.preview.emergentagent.com
- **API Base**: https://parkeasy-1.preview.emergentagent.com/api
- **Expo QR Code**: Scan from terminal output

## Testing with Backend APIs

All backend APIs have been tested and verified working:
✅ User Registration & Login
✅ Parking Lot Management
✅ Nearby Parking Discovery
✅ Booking System
✅ Payment Integration Structure
✅ Historical Data & Predictions

Test report available in `/app/test_result.md`

## Next Steps

1. **Add Razorpay Credentials**: Update backend/.env with your Razorpay keys
2. **Test Payments**: Try booking and payment flow
3. **Add More Parking Lots**: Operators should add real locations
4. **Test on Mobile**: Use Expo Go to test on physical devices
5. **Add Maps**: For production, integrate Google Maps API for visual map view

## Important Notes

- **Location Permissions**: App requires location access for finding nearby parking
- **GPS Navigation**: Shows nearby parking based on current location
- **Historical Data**: Predictions improve over time as more data is collected
- **Payment Ready**: Razorpay integration is complete, just needs credentials
- **Cross-Platform**: Works on iOS, Android, and Web

## Support

For issues or questions:
- Check backend logs: `/var/log/supervisor/backend.err.log`
- Check frontend logs: `/var/log/supervisor/expo.err.log`
- MongoDB logs: `/var/log/supervisor/mongodb*.log`

## License

Built for Emergent Agent Platform
