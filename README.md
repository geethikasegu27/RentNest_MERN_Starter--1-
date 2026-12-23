# RentNest – MERN Property Rental Platform

## Requirements
- Node.js 20+
- MongoDB local or Atlas

## Setup
1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI`, `JWT_SECRET`, and `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. Install and run the backend:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. In another terminal, run the frontend:
   ```bash
   cd client
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

The backend creates the administrator account from environment variables on startup if it does not already exist. Public registration supports only `tenant` and `owner`.

## Implemented starter workflows
- Tenant/owner registration and JWT login
- Role-protected routes and dashboards
- Owner verification and property approval by administrator
- Property create, update, delete, browse and filtering
- Wishlist, enquiries and visit requests
- Socket.IO chat foundation
- Responsive React interface

## Demo workflow
Register an owner, then log in as the configured admin and approve the owner. Log back in as the owner, create a property, approve it as admin, then register/login as a tenant and browse/enquire/request a visit.

## Notes
This is a runnable project foundation. For production, add email-based password reset, cloud image storage (Cloudinary/S3), stronger request validation, audit logs, automated tests, and deployment-specific security configuration. Image URLs are accepted in the property form in this starter.
