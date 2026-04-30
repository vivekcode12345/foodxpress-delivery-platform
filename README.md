# Food Delivery Management System

A full-stack food ordering and delivery tracking system with role-based access for users and admins.

## Screenshots

### Restaurant Browsing
![Restaurant Page](https://raw.githubusercontent.com/vivekcode12345/foodxpress-platform/main/screenshots/Screenshot%202026-04-30%20at%205.32.48%20PM.png)

### Menu & Cart
![Menu Page](https://raw.githubusercontent.com/vivekcode12345/foodxpress-platform/main/screenshots/Screenshot%202026-04-30%20at%205.33.35%20PM.png)

### Order Management
![Orders Page](https://raw.githubusercontent.com/vivekcode12345/foodxpress-platform/main/screenshots/Screenshot%202026-04-30%20at%205.34.08%20PM.png)

## Tech Stack

- Frontend: HTML, CSS, Vanilla JavaScript
- Backend: Node.js, Express.js
- Database: MySQL (mysql2)
- Auth: JWT + bcryptjs
- Uploads: multer (server-side image uploads)

## Project Structure

- frontend/: UI pages, styles, and browser scripts
- backend/: Express API, middleware, controllers, models, DB config

## Getting Started

1. Open terminal in project root.
2. Move to backend folder:

```bash
cd backend
```

3. Install dependencies (first run only):

```bash
npm install
```

4. Configure environment in backend/.env (DB host, user, password, database, JWT secret).
5. Start server:

```bash
npm start
```

6. Open app in browser:

```text
http://localhost:5000/pages/index.html
```

## Live Demo

Check out the live deployment:

```text
https://foodxpress-platform.onrender.com
```

## Core Features

### Authentication and Roles

- Secure register/login with password hashing
- JWT-based protected API access
- Role-based UI and routes (user vs admin)

### User Features

- Browse restaurants and menus
- Filter restaurants/menu by category and price range
- Add items to cart (including multiple restaurants)
- Checkout with payment method selection
- View order history with delivery status timeline

### Admin Features

- Manage restaurants (create, edit, delete)
- Manage menu items (create, edit, delete)
- Approve and progress order delivery status
- Track customer details and payment status

### Order and Delivery Workflow

- User places order(s)
- Admin updates status through stages:
	- Approved
	- Preparing
	- Out for Delivery
	- Delivered
	- Cancelled
- User can track status updates in My Orders

### Image Uploads

- Server-side image upload endpoint
- Validation for file type and size
- Uploaded assets served from /uploads

## API Base URL

```text
http://localhost:5000/api
```

## Notes

- Static frontend is served by the backend Express server.
- If UI changes do not appear, do a hard refresh in browser (Cmd+Shift+R on macOS).
