#!/bin/bash

# Shower Tracker - Interactive Setup Script

# Colors for better UI
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}=======================================${NC}"
echo -e "${GREEN}   Shower Tracker - Setup Wizard       ${NC}"
echo -e "${BLUE}=======================================${NC}"
echo ""

# Prerequisite check
echo -e "${YELLOW}Checking prerequisites...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}Warning: 'node' not found. Please install Node.js to run this project.${NC}"
fi
echo "Done."
echo ""

# Configuration gathering
echo -e "${BLUE}--- Configuration ---${NC}"

# Port
read -p "Enter the application port [default: 3000]: " port
port=${port:-3000}

# Timeout
read -p "Enter session timeout in minutes [default: 20]: " timeout_mins
timeout_mins=${timeout_mins:-20}
timeout_ms=$((timeout_mins * 60 * 1000))

# Generate .env file
echo ""
echo -e "${YELLOW}Generating configuration...${NC}"
# Note: shower-app uses hardcoded values in server.js, we should update those or use process.env
# For now, let's update server.js directly using sed for simplicity in this plug-and-play version
sed -i "s/const PORT = [0-9]*/const PORT = $port/" server.js
sed -i "s/const TIMEOUT_MS = [0-9]* \* 60 \* 1000/const TIMEOUT_MS = $timeout_mins * 60 * 1000/" server.js

echo ""
echo -e "${BLUE}--- Household Members ---${NC}"
echo -e "Add the names and emojis for people who will use the app."

member_html=""
while true; do
    read -p "Member Name (or press Enter to finish): " name
    if [ -z "$name" ]; then break; fi
    
    read -p "Emoji for $name [default: 👤]: " emoji
    emoji=${emoji:-👤}
    
    member_html+="\n          <button class=\"user-btn\" data-name=\"$name\">$emoji $name</button>"
done

if [ -n "$member_html" ]; then
    echo -e "${YELLOW}Updating UI with household members...${NC}"
    # Use sed to replace content between markers
    # Create a temporary file for the new HTML
    temp_file=$(mktemp)
    sed -e "/<!-- USER_GRID_START -->/,/<!-- USER_GRID_END -->/ {
        /<!-- USER_GRID_START -->/! { /<!-- USER_GRID_END -->/! d; }
        /<!-- USER_GRID_START -->/ a\\$member_html
    }" public/index.html > "$temp_file"
    mv "$temp_file" public/index.html
fi

echo -e "${GREEN}Setup complete!${NC}"
echo ""

# Installation
read -p "Would you like to install dependencies now? (y/n): " install_choice
if [[ "$install_choice" =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    npm install
    echo -e "${GREEN}Dependencies installed successfully!${NC}"
fi

echo ""
echo -e "${BLUE}=======================================${NC}"
echo -e "${GREEN}   Ready to Go!                        ${NC}"
echo -e "${BLUE}=======================================${NC}"
echo ""
echo -e "To start the tracker: ${BLUE}npm start${NC}"
echo ""
