@echo off
echo Starting Falcon Manufacturing System...
echo.
echo Setting up environment for Windows...
set NODE_ENV=development
set PORT=5000

echo Installing dependencies...
npm install

echo.
echo Starting the application...
echo Open your browser to: http://localhost:5000
echo.
npm run dev