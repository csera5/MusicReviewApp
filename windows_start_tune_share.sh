#!/bin/bash

# Function to open a URL in the default browser based on the OS
open_url() {
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        open "$1"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        xdg-open "$1"
    elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
        # Windows (Git Bash/Cygwin)
        start "" "$1"
    else
        echo "Cannot open URL: Unsupported OS."
    fi
}

# Function to clean up processes running on specified ports
cleanup() {
    echo "Stopping processes on ports 8000 and 3000..."

    # macOS and Linux cleanup
    if [[ "$OSTYPE" == "darwin"* ]] || [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Kill processes running on ports 8000 and 3000
        lsof -ti:8000 | xargs kill -9 2>/dev/null
        lsof -ti:3000 | xargs kill -9 2>/dev/null
    # Windows cleanup (Git Bash or Cygwin)
    elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
        # Kill processes using netstat and taskkill
        netstat -ano | grep ":8000" | awk '{print $5}' | xargs -n 1 taskkill //PID //F 2>/dev/null
        netstat -ano | grep ":3000" | awk '{print $5}' | xargs -n 1 taskkill //PID //F 2>/dev/null
    else
        echo "Cleanup not supported on this OS."
    fi

    echo "Processes on ports 8000 and 3000 have been stopped."
}

# Navigate to the Django project directory and start the Django server
echo "Starting Django server..."
(cd backend && djangoenv\\Scripts\\activate && python manage.py runserver) &

# Navigate to the Next.js project directory and start the Next.js server
echo "Starting Next.js server..."
(cd frontend && npm run dev) &

# Give servers some time to start up
sleep 5

# Open the ports in the default web browser
echo "Opening Django and Next.js ports in the browser..."
open_url "http://localhost:8000/api/users/?format=api"  # Django server
open_url "http://localhost:3000"  # Next.js server

# Wait for both processes to complete
wait