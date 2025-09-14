# 🚀 Frontend-Backend Connection Setup

This guide will help you connect your React Native frontend "yama" with your Spring Boot backend "backend".

## 📋 Prerequisites

Before starting, you need to install:

1. **Java 17+** (for Spring Boot backend)
2. **Node.js 18+** (for React Native frontend)

## 🔧 Installation Steps

### Step 1: Install Java

**Option A: Download from Oracle**
- Go to https://www.oracle.com/java/technologies/downloads/
- Download "Java 17" for macOS
- Install the .dmg file

**Option B: Install via Homebrew**
```bash
# Install Homebrew first
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Then install Java
brew install openjdk@17
```

### Step 2: Install Node.js

**Option A: Download from Node.js website**
- Go to https://nodejs.org/
- Download the LTS version for macOS
- Install the package

**Option B: Install via Homebrew**
```bash
brew install node
```

### Step 3: Verify Installation
```bash
java -version
node --version
npm --version
```

## 🏃‍♂️ Running the Applications

### Start the Spring Boot Backend

1. **Navigate to backend folder:**
   ```bash
   cd backend
   ```

2. **Start the backend:**
   ```bash
   ./mvnw spring-boot:run
   ```

3. **Wait for startup** - you should see:
   ```
   Tomcat started on port 8080 (http) with context path '/'
   Started BackendApplication in X.XXX seconds
   ```

### Start the React Native Frontend

1. **Navigate to yama folder:**
   ```bash
   cd yama
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the frontend:**
   ```bash
   npm start
   ```

## 🔗 Testing the Connection

### Test Backend Connection
```bash
cd yama
node test-connection.js
```

**Expected output:**
```
🔍 Testing connection to Spring Boot backend...
📍 Backend URL: http://localhost:8080
📡 Testing endpoint: /api/products/public

✅ Backend is running! Status: 200
📦 Products found: X
🎉 Connection successful! Your frontend can now communicate with the backend.
```

### Test Frontend-Backend Communication

1. **Open your app** in Expo Go or simulator
2. **Navigate to Home screen** - it should load products from backend
3. **Check console logs** for API calls

## 📱 What's Now Connected

### ✅ **Authentication System**
- Login/Register with Spring backend
- JWT token management
- Secure user sessions

### ✅ **Product Management**
- Fetch products from MySQL database
- Real-time data display
- Cart integration with backend data

### ✅ **API Endpoints**
- **Public**: `/api/products/public` (no auth required)
- **Protected**: `/api/products/*` (requires authentication)
- **Auth**: `/api/auth/login`, `/api/auth/register`

## 🐛 Troubleshooting

### Backend Won't Start
- **Java not installed**: Install Java 17+
- **Port 8080 busy**: Check if another service is using the port
- **Database connection**: Verify MySQL is running

### Frontend Can't Connect
- **Backend not running**: Start Spring Boot first
- **CORS issues**: Backend CORS is configured, restart if needed
- **Network issues**: Check if localhost:8080 is accessible

### Common Error Messages
```
❌ Connection failed: connect ECONNREFUSED 127.0.0.1:8080
```
**Solution**: Start your Spring Boot backend

```
❌ Backend not ready yet
```
**Solution**: Wait for backend to fully start (check logs)

## 🔄 Data Flow

```
React Native Frontend (yama) 
    ↓ HTTP Requests
Spring Boot Backend (backend)
    ↓ Database Queries
MySQL Database
```

## 📊 API Response Format

**Products endpoint response:**
```json
{
  "content": [
    {
      "id": 1,
      "name": "Product Name",
      "description": "Product Description",
      "price": 99.99,
      "stockQuantity": 100,
      "category": "Electronics",
      "imageUrl": "http://localhost:8080/uploads/image.jpg"
    }
  ],
  "totalElements": 1,
  "totalPages": 1,
  "size": 10,
  "number": 0
}
```

## 🎯 Next Steps

1. **Test the connection** using the test script
2. **Start both applications** (backend first, then frontend)
3. **Verify data flow** by checking the Home screen
4. **Test authentication** by trying to login/register
5. **Explore the app** to see real backend data

## 🆘 Need Help?

If you encounter issues:

1. **Check backend logs** for error messages
2. **Verify both apps are running** on correct ports
3. **Test backend directly** with curl or Postman
4. **Check database connection** and schema
5. **Review CORS configuration** in WebConfig.java

---

🎉 **Congratulations!** Your React Native frontend is now connected to your Spring Boot backend!
