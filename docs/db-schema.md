# Database Schema Documentation

## Overview
The database is designed using multiple collections to keep related data separated and normalized.

This avoids storing all profile information inside a single large document and supports cleaner relationships and CRUD operations.

## Collections

### 1. users
Stores authentication and identity information.

Fields:
- `_id`
- `fullName`
- `email`
- `passwordHash`
- `role`
- `isVerified`
- `lastLoginAt`
- `createdAt`
- `updatedAt`

### 2. verificationtokens
Stores email verification tokens.

Fields:
- `_id`
- `userId`
- `tokenHash`
- `expiresAt`
- `usedAt`
- `createdAt`
- `updatedAt`

Relationship:
- many verification tokens can belong to one user over time

### 3. passwordresettokens
Stores password reset tokens.

Fields:
- `_id`
- `userId`
- `tokenHash`
- `expiresAt`
- `usedAt`
- `createdAt`
- `updatedAt`

Relationship:
- many password reset tokens can belong to one user over time

### 4. profiles
Stores profile-level alumni information.

Fields:
- `_id`
- `userId`
- `bio`
- `linkedinUrl`
- `profileImage`
- `isFeaturedToday`
- `appearanceCountMonth`
- `appearanceMonth`
- `extraAppearanceGranted`
- `createdAt`
- `updatedAt`

Relationship:
- one profile belongs to one user

### 5. degrees
Stores degree records for a profile.

Fields:
- `_id`
- `profileId`
- `title`
- `universityName`
- `officialUrl`
- `completionDate`
- `createdAt`
- `updatedAt`

Relationship:
- many degrees belong to one profile

### 6. certifications
Stores certification records for a profile.

Fields:
- `_id`
- `profileId`
- `title`
- `provider`
- `officialUrl`
- `completionDate`
- `createdAt`
- `updatedAt`

Relationship:
- many certifications belong to one profile

### 7. licences
Stores professional licence records for a profile.

Fields:
- `_id`
- `profileId`
- `title`
- `awardingBody`
- `officialUrl`
- `completionDate`
- `createdAt`
- `updatedAt`

Relationship:
- many licences belong to one profile

### 8. courses
Stores short professional course records for a profile.

Fields:
- `_id`
- `profileId`
- `title`
- `provider`
- `officialUrl`
- `completionDate`
- `createdAt`
- `updatedAt`

Relationship:
- many courses belong to one profile

### 9. employments
Stores employment history records for a profile.

Fields:
- `_id`
- `profileId`
- `companyName`
- `jobTitle`
- `startDate`
- `endDate`
- `description`
- `createdAt`
- `updatedAt`

Relationship:
- many employment records belong to one profile

### 10. bids
Stores alumni bids for tomorrow’s featured slot.

Fields:
- `_id`
- `userId`
- `bidDate`
- `amount`
- `status`
- `isActive`
- `createdAt`
- `updatedAt`

Relationship:
- many bids belong to one user

Important notes:
- one active bid per user per target date
- blind bidding hides competitor amounts
- status transitions include pending, winning, outbid, won, lost, cancelled

### 11. apikeys
Stores hashed bearer tokens for API clients.

Fields:
- `_id`
- `userId`
- `name`
- `keyHash`
- `keyPrefix`
- `scopes`
- `isRevoked`
- `lastUsedAt`
- `expiresAt`
- `createdAt`
- `updatedAt`

Relationship:
- many API keys can belong to one user

### 12. apiusagelogs
Stores audit logs for API usage.

Fields:
- `_id`
- `apiKeyId`
- `endpoint`
- `method`
- `statusCode`
- `ipAddress`
- `userAgent`
- `usedAt`
- `createdAt`
- `updatedAt`

Relationship:
- many usage logs belong to one API key

## Entity Relationships Summary

- One `User` -> One `Profile`
- One `User` -> Many `VerificationToken`
- One `User` -> Many `PasswordResetToken`
- One `User` -> Many `Bid`
- One `User` -> Many `ApiKey`

- One `Profile` -> Many `Degree`
- One `Profile` -> Many `Certification`
- One `Profile` -> Many `Licence`
- One `Profile` -> Many `Course`
- One `Profile` -> Many `Employment`

- One `ApiKey` -> Many `ApiUsageLog`

## Indexing Notes
Recommended indexes:
- `users.email` unique
- `profiles.userId` unique
- `apikeys.keyHash` unique
- bid index to enforce one active bid per user per date
- lookup indexes on foreign keys such as `profileId`, `userId`, and `apiKeyId`

## Security-Relevant Fields
Security-sensitive data is stored in hashed form where appropriate:
- `passwordHash`
- `tokenHash`
- `keyHash`

This prevents raw secrets from being stored directly in the database.