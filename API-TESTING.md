# 🚀 SSRMS API - Quick Start Guide

## Problem Solved ✅

**Issue:** Port 3000 was already in use  
**Solution:** Server now runs on **port 3001**

## Server Status

The server is currently running on: **http://localhost:3001**

---

## 🧪 Testing the API

### Method 1: Using PowerShell (Invoke-WebRequest)

```powershell
# Test 1: Health Check
Invoke-WebRequest -Uri "http://localhost:3001/health" | Select-Object -ExpandProperty Content

# Test 2: Create a Request
$body = @{
    title = "Laptop repair needed"
    description = "Screen is broken"
    category = "IT"
    priority = "High"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3001/api/v1/requests" `
    -Method POST `
    -Body $body `
    -ContentType "application/json" | Select-Object -ExpandProperty Content

# Test 3: Get All Requests
Invoke-WebRequest -Uri "http://localhost:3001/api/v1/requests" | Select-Object -ExpandProperty Content

# Test 4: Get Single Request (replace REQ-2026-001 with actual ID)
Invoke-WebRequest -Uri "http://localhost:3001/api/v1/requests/REQ-2026-001" | Select-Object -ExpandProperty Content

# Test 5: Update Request Status
$updateBody = @{
    status = "In-Progress"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3001/api/v1/requests/REQ-2026-001" `
    -Method PATCH `
    -Body $updateBody `
    -ContentType "application/json" | Select-Object -ExpandProperty Content
```

### Method 2: Using curl (if installed)

```bash
# Health Check
curl http://localhost:3001/health

# Create Request
curl -X POST http://localhost:3001/api/v1/requests \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Laptop repair needed",
    "description": "Screen is broken",
    "category": "IT",
    "priority": "High"
  }'

# Get All Requests
curl http://localhost:3001/api/v1/requests

# Get Single Request
curl http://localhost:3001/api/v1/requests/REQ-2026-001

# Update Request
curl -X PATCH http://localhost:3001/api/v1/requests/REQ-2026-001 \
  -H "Content-Type: application/json" \
  -d '{"status": "In-Progress"}'
```

### Method 3: Using Postman or Thunder Client

1. Open Postman or Thunder Client (VS Code extension)
2. Import the collection below or create requests manually

---

## 📋 API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/v1/requests` | Create new request |
| GET | `/api/v1/requests` | Get all requests (with filters) |
| GET | `/api/v1/requests/:id` | Get single request |
| PATCH | `/api/v1/requests/:id` | Update request |
| DELETE | `/api/v1/requests/:id` | Delete request (Draft only) |

---

## 🔧 Server Management

### Start Server

```powershell
# Development mode (with auto-reload)
$env:PORT="3001"; npm run dev

# Production mode
$env:PORT="3001"; npm start
```

### Stop Server

Press `Ctrl + C` in the terminal running the server

### Change Port

To use a different port (e.g., 3002):

```powershell
$env:PORT="3002"; npm start
```

---

## ✅ Verification

Run this quick test in PowerShell:

```powershell
# Should return: {"success":true,"message":"Server is healthy",...}
Invoke-WebRequest -Uri "http://localhost:3001/health" | Select-Object -ExpandProperty Content
```

If you see a successful response, **your API is working! 🎉**

---

## 🐛 Troubleshooting

### Port Already in Use

If you get `EADDRINUSE` error:

1. **Option 1:** Use a different port (3002, 3003, etc.)
2. **Option 2:** Kill the process using the port:

```powershell
# Find process using port 3001
Get-NetTCPConnection -LocalPort 3001 | Select-Object OwningProcess

# Kill the process (replace PID with actual process ID)
Stop-Process -Id <PID> -Force
```

### Cannot Connect to Server

- Verify server is running (check terminal output)
- Verify correct port number
- Check Windows Firewall settings
- Try `http://127.0.0.1:3001` instead of `localhost`

---

## 📊 Sample Response

```json
{
  "success": true,
  "data": {
    "requestId": "REQ-2026-001",
    "title": "Laptop repair needed",
    "description": "Screen is broken",
    "status": "Submitted",
    "priority": "High",
    "category": "IT",
    "createdAt": "2026-01-20T10:30:00Z",
    "dueDate": "2026-01-23T10:30:00Z",
    "auditLog": [...]
  },
  "message": "Request created successfully"
}
```

---

## 🚀 Next Steps

1. ✅ Server is running on port 3001
2. ✅ Test with PowerShell commands above
3. Install REST client extension for easier testing
4. Add authentication (future)
5. Add frontend UI (future)

**Your API is now fully functional!** 🎉
