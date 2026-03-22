# SomDecor - Home Decor E-Commerce

Full-stack e-commerce website with **MongoDB + Express** backend and **Admin Dashboard**.

## Tech Stack

- **Frontend**: HTML, Tailwind CSS, JavaScript
- **Backend**: Node.js, Express
- **Database**: MongoDB (Mongoose)
- **Admin**: Dashboard for Products, Banners, Testimonials

## Setup

### 1. Install MongoDB
Make sure MongoDB is running locally, or use MongoDB Atlas connection string.

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file (copy from `.env.example`):
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/somdecor
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
SESSION_SECRET=change-this-in-production
```

### 3. Seed Database (optional)

```bash
cd backend
npm run seed
```

This populates Products, Promotional Banners, and Testimonials with sample data.

### 4. Start Server

From project root:
```bash
npm start
```

Or from backend folder:
```bash
cd backend
npm start
```

Visit:
- **Website**: http://localhost:5000
- **Admin Dashboard**: http://localhost:5000/admin
- **API**: http://localhost:5000/api

## Admin Dashboard

Access at `/admin` to manage. **Login required** (default: username `admin`, password `admin123`).

- **Products** - Add, edit, delete products (name, price, category, color, size, material, image, description, rating, featured)
- **Promotional Banners** - Add, edit, delete promo slider banners (title, subtitle, image, button, badge, gradient)
- **Testimonials** - Add, edit, delete "What Our Customers Say" reviews (name, initial, review, rating, featured)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | Get all products |
| GET | /api/products/:id | Get single product |
| POST | /api/products | Create product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product |
| GET | /api/banners | Get all banners |
| POST | /api/banners | Create banner |
| PUT | /api/banners/:id | Update banner |
| DELETE | /api/banners/:id | Delete banner |
| GET | /api/testimonials | Get all testimonials |
| POST | /api/testimonials | Create testimonial |
| PUT | /api/testimonials/:id | Update testimonial |
| DELETE | /api/testimonials/:id | Delete testimonial |

## Frontend–Backend Connection

- **Products come from the database** when the backend is running.
- **Open the site at http://localhost:5000** (not file:// or Live Server) so products load from MongoDB.
- If the backend is not running, products use a static fallback and a yellow banner appears.
- Run `cd backend && npm start` then visit http://localhost:5000 to see products from the database.

## Project Structure

```
Home dicoration/
├── index.html, products.html, etc.  # Frontend pages
├── css/, js/                         # Frontend assets (incl. config.js)
├── admin/                            # Admin dashboard
│   ├── index.html
│   ├── products.html
│   ├── banners.html
│   └── testimonials.html
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── models/                       # Product, Banner, Testimonial
│   ├── routes/                       # API routes
│   └── seed.js
└── README.md
```
