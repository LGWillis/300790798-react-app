# Recipe API

## Description
A backend API for managing recipes with user authentication and authorization. This has been repurposed to serve as an API for a cookie website

## Setup

1. Clone repo
2. Install dependencies:
   npm install

3. Create .env file:
   
# Server
   PORT=3000
   NODE_ENV=development
   SESSION_SECRET=replace-with-a-long-random-string
   FRONTEND_ORIGIN=http://localhost:5173
   COOKIE_SAMESITE=lax

# Database
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=your_database_name
   DB_SSL=false

4. Start server:
   node server.js

## API Endpoints

### Auth
POST /auth/register  
POST /auth/login  
POST /auth/logout  

### Recipes
GET /auth/me
GET /recipes  
GET /recipes/:id  
GET /orders/:id
POST /orders
PATCH /orders/:id
POST /recipes (protected)  
PUT /recipes/:id (protected + ownership)  
DELETE /recipes/:id (protected + ownership)

## Side notes
- Uses session-based authentication
- Users can only modify their own recipes