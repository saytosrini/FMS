# Windows Setup Guide - Falcon Manufacturing System

## Quick Start for Windows

### Option 1: Use the Batch File (Easiest)
1. Double-click `start-windows.bat` 
2. Wait for installation and startup
3. Open browser to `http://localhost:5000`

### Option 2: Manual Setup
1. Open Command Prompt or PowerShell as Administrator
2. Navigate to your project folder:
   ```cmd
   cd C:\WebApp\falcon-manufacturing-app
   ```
3. Install dependencies:
   ```cmd
   npm install
   ```
4. Start the application:
   ```cmd
   set NODE_ENV=development && npm run dev
   ```
5. Open browser to `http://localhost:5000`

## Troubleshooting Windows Issues

### Error: ENOTSUP (Port Binding Issue)
✅ **FIXED**: The application now automatically detects Windows and uses `localhost` instead of `0.0.0.0`

If you still get errors:
1. Try a different port:
   ```cmd
   set PORT=3000 && npm run dev
   ```
2. Check if port 5000 is in use:
   ```cmd
   netstat -ano | findstr :5000
   ```
3. Kill any conflicting processes:
   ```cmd
   taskkill /PID [PID_NUMBER] /F
   ```

### Node.js Version Issues
- Ensure you have Node.js 18+ installed
- Download from: https://nodejs.org/
- Verify installation:
  ```cmd
  node --version
  npm --version
  ```

### Permission Issues
- Run Command Prompt as Administrator
- Or use PowerShell with elevated privileges

### Firewall/Antivirus
- Allow Node.js through Windows Firewall
- Temporarily disable antivirus if connection issues persist

## Development on Windows

### Recommended Tools
- **VS Code**: Best editor for this project
- **Git for Windows**: Version control
- **Windows Terminal**: Better command line experience

### Browser Testing
- **Chrome/Edge**: Primary testing browsers
- **Firefox**: Secondary testing
- **Mobile Testing**: Use browser dev tools (F12 → Device toolbar)

## Deployment Options for Windows

### Local Network Deployment
1. Find your local IP address:
   ```cmd
   ipconfig
   ```
2. Share the application URL: `http://[YOUR_IP]:5000`
3. Ensure Windows Firewall allows incoming connections

### IIS Deployment (Advanced)
1. Build the application:
   ```cmd
   npm run build
   ```
2. Configure IIS to serve the built files
3. Set up reverse proxy to Node.js application

## Client Demo on Windows

### Setup for Client Presentation
1. **Before Client Arrives:**
   - Run `start-windows.bat`
   - Test on `http://localhost:5000`
   - Prepare tablet/mobile view in browser

2. **During Demo:**
   - Use laptop connected to projector
   - Have tablet available for hands-on demo
   - Keep batch file ready for quick restart if needed

3. **Demo URLs:**
   - Main app: `http://localhost:5000`
   - Reports: `http://localhost:5000/reports`

### Backup Plans
- Screenshots saved in demo folder
- PowerPoint presentation ready
- Mobile hotspot if WiFi fails

## Performance Tips for Windows

### Speed Optimization
- Close unnecessary applications
- Use SSD if available
- Increase Node.js memory if needed:
  ```cmd
  set NODE_OPTIONS=--max-old-space-size=4096
  ```

### Development Mode
- Application auto-reloads on code changes
- Hot reload for faster development
- Use `Ctrl+C` to stop the server

## Common Windows Commands

### Starting the App
```cmd
# Set environment and start
set NODE_ENV=development && npm run dev

# Custom port
set PORT=3000 && npm run dev

# With more memory
set NODE_OPTIONS=--max-old-space-size=4096 && npm run dev
```

### Stopping the App
- Press `Ctrl+C` in the command prompt
- Or close the command prompt window

### Checking Status
```cmd
# Check if running
netstat -ano | findstr :5000

# View all Node processes
tasklist | findstr node
```

## Security Considerations

### Local Development
- Application only accessible from local machine by default
- No external network access unless specifically configured

### Network Sharing
- Only share on trusted networks
- Consider using HTTPS for production deployment
- Implement authentication for multi-user access

## Getting Help

### Common Issues
1. **Port already in use**: Change port or kill existing process
2. **Permission denied**: Run as Administrator
3. **Module not found**: Run `npm install` again
4. **Slow performance**: Close other applications, use SSD

### Support Resources
- Check the main README.md for general issues
- Review the demo guide for presentation problems
- Contact development team for technical support

---

## Success Checklist ✅

- [ ] Node.js installed and working
- [ ] Dependencies installed (`npm install`)
- [ ] Application starts without errors
- [ ] Browser loads `http://localhost:5000`
- [ ] Demo data appears on dashboard
- [ ] Can create and manage jobs
- [ ] Export functionality works
- [ ] Mobile view displays correctly

**Your Windows system is now ready for the Falcon Manufacturing demo!**