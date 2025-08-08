# Store Rating Platform 🏪⭐

A comprehensive full-stack web application for rating and managing stores with role-based authentication and analytics.

## Features

- **Multi-Role Authentication**: System Admin, Store Owner, and Normal User roles
- **Store Management**: Create, update, and manage store information
- **Rating System**: 5-star rating system with reviews
- **Analytics Dashboard**: Comprehensive statistics and insights
- **Search & Filter**: Advanced filtering for stores and users
- **Responsive Design**: Works on desktop and mobile devices
- **Database Flexibility**: Supports both PostgreSQL and MySQL

## Tech Stack

### Frontend
- **React** with TypeScript
- **Tailwind CSS** for styling
- **Radix UI** components
- **Wouter** for routing
- **TanStack Query** for state management
- **React Hook Form** with Zod validation

### Backend
- **Express.js** with TypeScript
- **Drizzle ORM** for database operations
- **JWT** authentication
- **bcrypt** for password hashing
- **RESTful API** design

### Database
- **PostgreSQL** (Neon serverless)
- **MySQL** (your own database)
- **Automatic schema migrations**

## Quick Start

### 1. Download the Project

Download this project as a ZIP file or clone it to your local machine.

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment

`.env` and fill in your database connection:


### 4. Database Setup

For MySQL:
```bash
node scripts/setup-mysql.js
```

For PostgreSQL:
```bash
npm run db:push
```

### 5. Start Development Server

```bash
npm run dev
```

Visit: **http://localhost:5000**

## Test Accounts

- **Admin**: admin@storerate.com / Admin123!
- **User**: john@example.com / Admin123!
- **Store Owner**: mike@storeowner.com / Admin123!

## Documentation


## Project Structure

```
├── client/          # React frontend application
├── server/          # Express backend API
├── shared/          # Shared types and schemas
├── scripts/         # Database setup scripts
└── docs/           # Documentation files
```

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run check        # TypeScript type checking
npm run db:push      # PostgreSQL schema push
npm run mysql:setup  # MySQL database setup
```

## User Roles & Permissions

### System Administrator
- Manage all users and stores
- View comprehensive analytics
- Access admin dashboard
- Full CRUD operations

### Store Owner
- Manage their own stores
- View store-specific analytics
- Respond to customer ratings
- Update store information

### Normal User
- Rate and review stores
- Search and filter stores
- Manage personal profile
- View rating history

## Key Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control
- Secure password hashing
- Session management

### 🏪 Store Management
- Store registration and verification
- Store profile management
- Owner assignment
- Store search and filtering

### ⭐ Rating System
- 5-star rating scale
- Written reviews
- Rating analytics
- User rating history

### 📊 Analytics Dashboard
- User statistics
- Store performance metrics
- Rating trends
- Revenue insights

### 🔍 Search & Filter
- Advanced store search
- Filter by rating, location
- User management filters
- Real-time search results

## Database Schema

### Users Table
- ID, name, email, password
- Role (admin, user, store_owner)
- Address and contact information
- Timestamps

### Stores Table
- ID, name, email, address
- Owner relationship
- Average rating calculation
- Store metadata

### Ratings Table
- User and store relationships
- Rating value (1-5 stars)
- Review comments
- Timestamps

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based route protection
- Input validation with Zod
- SQL injection prevention
- XSS protection

## Performance Features

- Database query optimization
- Indexed columns for fast searches
- Lazy loading of components
- Optimized API responses
- Caching with TanStack Query

## Deployment

Ready for deployment on:
- **Vercel** (recommended for full-stack)
- **Railway** (database + app)
- **Netlify** (frontend) + **Railway** (backend)
- **DigitalOcean App Platform**
- **AWS/Google Cloud/Azure**

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support



Built with ❤️ using modern web technologies