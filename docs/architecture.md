# Architecture Overview

## Architectural Pattern
This application follows the MVC (Model-View-Controller) architectural pattern.

### Models
Models define the data structure and database relationships using Mongoose schemas.

Main models:
- User
- VerificationToken
- PasswordResetToken
- Profile
- Degree
- Certification
- Licence
- Course
- Employment
- Bid
- ApiKey
- ApiUsageLog

### Views
Views are implemented using EJS templates and are responsible for rendering server-side HTML pages.

Main view groups:
- authentication
- dashboard
- profile management
- bidding
- developer tools
- error pages

### Controllers
Controllers handle incoming requests, validate business logic, interact with models, and return rendered views or JSON responses.

Main controllers:
- authController
- profileController
- biddingController
- dashboardController
- developerController
- publicApiController

## Application Layers

### 1. Web Layer
The web layer provides browser-based functionality using:
- Express routes
- EJS templates
- session-based authentication
- flash messages

### 2. API Layer
The API layer provides client-agnostic JSON responses for external consumers.

Main API feature:
- `GET /api/v1/featured-alumnus`

Security:
- bearer-token authentication using API keys
- usage logging
- key revocation support

### 3. Service Layer
The service layer contains reusable domain logic.

Examples:
- winner selection logic
- featured alumnus activation
- token generation and hashing
- email service abstraction

### 4. Background Job Layer
The background job layer handles scheduled tasks.

Example:
- daily cron job for winner selection and featured alumnus activation

## Authentication Design

### Browser Authentication
Web users authenticate through session-based login using:
- express-session
- connect-mongo
- session cookies

### Verification and Reset Tokens
Email verification and password reset use:
- cryptographically random tokens
- hashed token storage
- expiry times
- single-use token logic

### API Authentication
API clients authenticate using bearer tokens:
- raw API keys shown once at creation
- hashed API key storage in database
- revocation and expiry support
- request logging for auditing

## Blind Bidding Design
The bidding system supports:
- one active bid per user for tomorrow’s slot
- blind bidding without exposing the current highest amount
- winning/not-winning feedback only
- increase-only updates
- cancellation
- bid history tracking

Winner selection:
- highest active bid wins
- ties are resolved by earliest creation time
- winner’s profile becomes featured
- appearance count is updated for monthly limit enforcement

## Security Design
The application includes:
- bcrypt password hashing
- Helmet security headers
- CSRF protection for web forms
- rate limiting for sensitive routes
- hashed verification/reset/API tokens
- input validation using express-validator
- protected routes with middleware checks

## Documentation Design
The project includes:
- `.env.example` for environment setup
- Swagger docs at `/api-docs`
- database schema documentation
- architecture documentation
- README with setup and test instructions

## Why MVC Was Chosen
MVC was selected because it:
- separates concerns clearly
- improves maintainability
- makes the project easier to explain during viva
- supports both server-rendered pages and JSON APIs cleanly
- keeps business logic separate from presentation logic