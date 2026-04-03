# Alumni Influencer Platform

## Overview
The Alumni Influencer Platform is a Node.js, Express, MongoDB MVC web application and protected public API built for the Advanced Server-Side coursework.

The platform allows university alumni to:
- register and verify their accounts
- manage professional profiles
- upload profile images
- participate in a blind bidding system
- become the featured alumnus of the day

The platform also provides:
- bearer-token secured developer API access
- API key generation and revocation
- API usage logging
- interactive Swagger documentation

## Features

### 1. Alumni Registration and Authentication
- University email registration
- Strong password validation
- Secure password hashing with bcrypt
- Email verification with single-use expiring tokens
- Secure session-based login/logout
- Password reset with expiring tokens

### 2. Complete Alumni Profile Management
- Biography
- LinkedIn profile URL
- Degrees with official links and completion dates
- Certifications with official links and completion dates
- Licences with official links and completion dates
- Short professional courses with official links and completion dates
- Employment history with start and end dates
- Profile image upload
- Edit and delete support for profile items

### 3. Blind Bidding System
- Place a bid for tomorrow’s featured slot
- Blind bidding without revealing the highest amount
- Winning / not winning feedback only
- Increase-only bid updates
- Bid cancellation
- Bid history tracking
- Monthly appearance limit tracking
- Automated winner selection with cron job

### 4. Security
- bcrypt password hashing
- Helmet security headers
- CSRF protection for web forms
- Rate limiting for sensitive routes
- Bearer-token API security
- API key hashing before storage
- Verification and password reset token hashing
- Protected session-based routes

### 5. Developer API
- Generate API keys
- Revoke API keys
- View API usage logs
- Get today’s featured alumnus through protected API
- Swagger UI documentation at `/api-docs`

## Tech Stack
- Node.js
- Express.js
- MongoDB
- Mongoose
- EJS
- Express Session
- Connect-Mongo
- bcrypt
- Multer
- Nodemailer
- Swagger UI
- node-cron

## Project Structure
```text
config/
controllers/
docs/
jobs/
middlewares/
models/
public/
routes/
  api/
  web/
services/
utils/
validators/
views/
app.js
server.js

Setup Instructions:

1. Clone the repository

git clone <your-repository-url>
cd alumni-api

2. Install dependencies

npm install

3. Create environment variables
Copy .env.example to .env and update the values.

4. Start MongoDB
Make sure MongoDB is running locally on:

mongodb://127.0.0.1:27017

5. Start the application

npm run dev

6. Open the application
Web app: http://localhost:3000
Swagger docs: http://localhost:3000/api-docs

Development Notes:
In development mode, verification links and reset-password links are printed in the terminal instead of being sent by email.
A temporary manual winner-selection button is available to help test bidding without waiting until midnight.
API keys are shown only once when generated. After that, only the key prefix and hashed version remain stored.

Testing the Main Flows:

Registration and verification
1.Register with a university email
2.Copy the verification link from the terminal
3.Open the link in the browser
4.Log in after verification

Password reset
1.Open /forgot-password
2.Submit your email
3.Copy the reset link from the terminal
4.Open the link and set a new password

Profile management
1.Log in
2.Open /profile/edit
3.Add biography, LinkedIn URL, education, certifications, licences, courses, employment
4.Upload a profile image

Bidding
1.Log in with one or more verified users
2.Open /bidding
3.Place bids for tomorrow’s slot
4.Run winner selection
5.Check the home page featured alumnus

API testing
1.Generate an API key at /developer/api-keys
2.Copy the raw key
3.Call:
curl -H "Authorization: Bearer YOUR_API_KEY" http://localhost:3000/api/v1/featured-alumnus

Security Design Summary:
Passwords are never stored in plain text.
Email verification, password reset tokens, and API keys are hashed before storage.
Session-based authentication is used for browser users.
Bearer-token authentication is used for API clients.
CSRF protection is applied to form-based web routes.
Rate limiting protects sensitive endpoints.
Helmet provides common HTTP security headers.

Documentation:
Architecture: docs/architecture.md
Database schema: docs/db-schema.md
Swagger UI: /api-docs

Author:
Isindu Nimandith