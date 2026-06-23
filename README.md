# Restaurant Management System

A comprehensive full-stack restaurant management system built with **Angular 21** (Frontend) and **PHP + MySQL** (Backend). The system provides three distinct role-based interfaces: Waiter, Cashier, and Admin.

## 🎯 Features Overview

### **Waiter Role** (Blue/Teal Theme)
- Table assignment and management
- Menu browsing and order creation
- Order status tracking
- Real-time table status updates
- Order history view
- User registration and authentication

### **Cashier Role** (Pink/Rose Theme)
- Ready order management
- Voucher generation for billing
- Payment processing (Cash, Card, Digital)
- Performance metrics tracking
- Cash handling operations
- Split-bill functionality

### **Admin Role** (Purple Gradient Theme)
- Dashboard with real-time statistics
- Employee management (Waiters & Cashiers)
- Menu and category management
- Table and reservation management
- Order monitoring (all statuses)
- Performance analytics (Waiters & Cashiers)
- Reports & Analytics (Sales, Popular Items, Peak Times, Payments)
- System settings configuration

## 🏗️ Technology Stack

### Frontend
- **Framework:** Angular 21 (Standalone Components)
- **State Management:** Signals
- **HTTP Client:** Angular HttpClient
- **Routing:** Angular Router with lazy loading
- **Styling:** Component-scoped CSS with modern gradients

### Backend
- **Language:** PHP 8+
- **Database:** MySQL 5.7+
- **API Style:** RESTful JSON APIs
- **Security:** Prepared statements for SQL injection prevention

### Database
- **RDBMS:** MySQL
- **Tables:** 13+ tables including users, orders, menu, tables, vouchers, payments, etc.

## 📁 Project Structure

```
Desktop/Angular/
├── Backend_php/                  # PHP Backend
│   ├── config.php               # Database configuration
│   ├── schema.sql               # Core database schema
│   ├── cashier_schema.sql       # Cashier extensions
│   ├── admin_schema.sql         # Admin extensions
│   │
│   ├── auth.php                 # Waiter authentication
│   ├── register.php             # Waiter registration
│   ├── tables.php               # Table operations
│   ├── menu.php                 # Menu retrieval
│   ├── orders.php               # Order CRUD
│   ├── waiter_orders.php        # Waiter-specific orders
│   │
│   ├── cashier_auth.php         # Cashier authentication
│   ├── cashier_register.php     # Cashier registration
│   ├── cashier_ready.php        # Ready orders for payment
│   ├── cashier_performance.php  # Cashier performance metrics
│   ├── voucher.php              # Voucher generation
│   ├── payments.php             # Payment processing
│   │
│   ├── admin_auth.php           # Admin authentication
│   ├── admin_employees.php      # Employee management
│   ├── admin_menu.php           # Menu management
│   ├── admin_tables.php         # Table & reservation management
│   ├── admin_orders.php         # Order monitoring
│   ├── admin_performance.php    # Performance analytics
│   ├── admin_reports.php        # Reports & analytics
│   └── admin_settings.php       # System settings
│
└── Frontend/                     # Angular Frontend
    ├── angular.json             # Angular configuration
    ├── package.json             # NPM dependencies
    ├── tsconfig.json            # TypeScript configuration
    │
    └── src/
        ├── main.ts              # Application entry point
        ├── index.html           # HTML shell
        ├── styles.css           # Global styles
        │
        └── app/
            ├── app.ts           # Root component
            ├── app.config.ts    # App configuration
            ├── app.routes.ts    # Route definitions
            │
            ├── services/        # Shared services
            │   ├── api.service.ts      # Waiter API service
            │   ├── auth.service.ts     # Waiter auth service
            │   ├── state.service.ts    # Waiter state management
            │   ├── cashier.service.ts  # Cashier service
            │   └── admin.service.ts    # Admin service
            │
            ├── waiter/          # Waiter components
            │   ├── login.component.ts
            │   ├── register.component.ts
            │   ├── waiter-layout.component.ts
            │   ├── tables.component.ts
            │   ├── order.component.ts
            │   ├── order-status-bill.component.ts
            │   └── waiter-overview.component.ts
            │
            ├── cashier/         # Cashier components
            │   ├── cashier-login.component.ts
            │   ├── cashier-register.component.ts
            │   ├── cashier-layout.component.ts
            │   ├── orders-list.component.ts
            │   ├── voucher.component.ts
            │   ├── cash-handling.component.ts
            │   ├── performance.component.ts
            │   └── cashier-performance.resolver.ts
            │
            └── admin/           # Admin components
                ├── admin-login.component.ts
                ├── admin-layout.component.ts
                ├── admin-dashboard.component.ts
                ├── admin-employees.component.ts
                ├── admin-menu.component.ts
                ├── admin-tables.component.ts
                ├── admin-orders.component.ts
                ├── admin-performance.component.ts
                ├── admin-reports.component.ts
                └── admin-settings.component.ts
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **PHP** 8.0+ with mysqli extension
- **MySQL** 5.7+ or MariaDB 10.3+
- **Angular CLI** (`npm install -g @angular/cli`)
- **Web Server:** XAMPP, WAMP, or PHP built-in server

### Installation

#### 1. Clone/Download the Project

```bash
# Navigate to the project directory
cd Desktop/Angular
```

#### 2. Database Setup

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS restaurant_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Apply schemas in order
mysql -u root -p restaurant_db < Backend_php/schema.sql
mysql -u root -p restaurant_db < Backend_php/cashier_schema.sql
mysql -u root -p restaurant_db < Backend_php/admin_schema.sql

# Optional: Load sample data
mysql -u root -p restaurant_db < Backend_php/cashier_sample_data.sql
```

#### 3. Backend Configuration

Edit `Backend_php/config.php`:

```php
<?php
$servername = "localhost";
$username = "root";        // Your MySQL username
$password = "";            // Your MySQL password
$dbname = "restaurant_db";

// Create connection
$mysqli = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($mysqli->connect_error) {
    die("Connection failed: " . $mysqli->connect_error);
}

// Set charset
$mysqli->set_charset("utf8mb4");

// CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>
```

#### 4. Start Backend Server

**Option A: PHP Built-in Server (Recommended for Development)**
```bash
cd Backend_php
php -S localhost:8000
```

**Option B: XAMPP/WAMP**
1. Copy `Backend_php` folder to `C:/xampp/htdocs/`
2. Start Apache from XAMPP Control Panel
3. Backend will be available at `http://localhost/Backend_php`

#### 5. Frontend Setup

```bash
cd Frontend

# Install dependencies
npm install

# Start development server
ng serve

# Open browser at http://localhost:4200
```

#### 6. Configure API Base URL

In browser console (F12):

```javascript
// For PHP built-in server
localStorage.setItem('apiBaseUrl', 'http://localhost:8000');

// For XAMPP/Apache
localStorage.setItem('apiBaseUrl', 'http://localhost/Backend_php');
```

## 🔐 Default Credentials

### Admin
- **Username:** `admin`
- **Password:** `admin123`
- **Access:** Full system control

### Waiter (Sample - Register your own)
- Register at: `http://localhost:4200/register`

### Cashier (Sample - Register your own)
- Register at: `http://localhost:4200/cashier/register`

## 🎨 Role-Based Themes

### Waiter Interface
- **Primary Color:** Blue (#42a5f5)
- **Accent:** Teal (#00bcd4)
- **Routes:** `/login`, `/register`, `/tables`, `/order/:id`, `/order-status`

### Cashier Interface
- **Primary Color:** Pink (#fb7185)
- **Accent:** Rose (#f43f5e)
- **Routes:** `/cashier/login`, `/cashier/register`, `/cashier/orders`, `/cashier/performance`

### Admin Interface
- **Primary Gradient:** Purple (#667eea → #764ba2)
- **Accent:** Gold (#ffd700)
- **Routes:** `/admin/login`, `/admin/dashboard`, `/admin/employees`, `/admin/menu`, etc.

## 📋 Usage Guide

### Waiter Workflow

1. **Login/Register** at the waiter login page
2. **View Tables** - See all tables and their status
3. **Assign Table** - Click to self-assign an available table
4. **Create Order** - Select menu items and add to order
5. **Submit Order** - Send order to kitchen
6. **Track Status** - Monitor order progress (pending → sent → preparing → ready → served)
7. **Complete Order** - Mark as completed when served

### Cashier Workflow

1. **Login** at cashier login page
2. **View Ready Orders** - See orders ready for payment
3. **Generate Voucher** - Click on order to create billing voucher
4. **Select Items** - Choose full bill or split-bill items
5. **Process Payment** - Select payment method (Cash/Card/Digital)
6. **Complete** - Order marked as paid

### Admin Workflow

1. **Login** with admin credentials
2. **Dashboard** - View real-time statistics
3. **Manage Employees** - Add/edit/delete waiters and cashiers
4. **Manage Menu** - CRUD operations on menu items and categories
5. **Manage Tables** - Control table status and reservations
6. **Monitor Orders** - Real-time view of all orders
7. **View Performance** - Analyze waiter and cashier metrics
8. **Generate Reports** - Sales, popular items, peak times
9. **Configure Settings** - Service charges, tax rates, business info

## 🛠️ Development

### Running Tests

```bash
cd Frontend
npm test
```

### Building for Production

```bash
cd Frontend
ng build --configuration production
```

Output will be in `Frontend/dist/`

### Code Structure

- **Standalone Components:** All components are standalone (no NgModules)
- **Signals:** Reactive state management using Angular signals
- **Lazy Loading:** Routes are lazy-loaded for optimal performance
- **Service Layer:** API calls abstracted into services
- **Type Safety:** Full TypeScript interfaces for all data models

## 🔒 Security Notes

### Current Implementation
- ✅ Prepared statements for SQL queries
- ✅ CORS headers configured
- ✅ Password hashing (SHA2 - basic)
- ⚠️ localStorage-based sessions (for development)

### Recommended for Production
1. **Password Hashing:** Migrate from SHA2 to `password_hash()` with bcrypt/Argon2
2. **Authentication:** Implement JWT tokens or PHP sessions
3. **Authorization:** Add role-based middleware to all endpoints
4. **CORS:** Restrict to specific origins (not `*`)
5. **HTTPS:** Use SSL certificates in production
6. **Input Validation:** Add comprehensive server-side validation
7. **Rate Limiting:** Prevent brute force attacks
8. **SQL Injection:** Already protected with prepared statements ✓

## 📊 Database Schema

### Core Tables
- `waiters` - Waiter accounts
- `cashiers` - Cashier accounts
- `admins` - Admin accounts
- `restaurant_tables` - Table information
- `categories` - Menu categories
- `menu_items` - Menu items
- `orders` - Customer orders
- `order_items` - Order line items

### Extended Tables
- `vouchers` - Payment vouchers
- `voucher_items` - Voucher line items
- `payments` - Payment records
- `reservations` - Table reservations
- `system_settings` - System configuration
- `promotions` - Promotional offers
- `activity_logs` - Audit trail

## 🐛 Troubleshooting

### Issue: "No data showing"
**Solution:**
1. Verify PHP backend is running
2. Check MySQL connection in `config.php`
3. Verify API base URL in localStorage
4. Check browser console for errors

### Issue: "CORS errors"
**Solution:**
1. Ensure `config.php` has proper CORS headers
2. Restart PHP server after changes
3. Clear browser cache (Ctrl+Shift+R)

### Issue: "Tables text not visible"
**Solution:**
1. Stop `ng serve` (Ctrl+C)
2. Restart: `ng serve`
3. Hard refresh browser: Ctrl+Shift+R

### Issue: "Category filter not working"
**Solution:**
1. Restart PHP backend (backend code changed)
2. Clear Angular cache: Delete `.angular/` folder
3. Restart `ng serve`
4. Hard refresh browser

### Issue: "Double-click required"
**Solution:**
1. Clear browser cache
2. Check ChangeDetectorRef is injected
3. Verify event handlers use proper binding

## 📚 API Documentation

### Waiter Endpoints
- `POST /auth.php` - Login
- `POST /register.php` - Register
- `GET /tables.php` - Get all tables
- `POST /tables.php` - Assign/unassign table
- `GET /menu.php` - Get menu
- `GET /orders.php?table_id=X` - Get order
- `POST /orders.php` - Create/update order
- `GET /waiter_orders.php?waiter_id=X` - Get waiter orders

### Cashier Endpoints
- `POST /cashier_auth.php` - Login
- `POST /cashier_register.php` - Register
- `GET /cashier_ready.php` - Get ready orders
- `POST /voucher.php` - Generate voucher
- `POST /payments.php` - Process payment
- `GET /cashier_performance.php?cashier_id=X` - Get performance

### Admin Endpoints
- `POST /admin_auth.php` - Login
- `GET /admin_employees.php` - Get employees
- `POST /admin_employees.php` - Manage employees
- `GET /admin_menu.php` - Get menu
- `POST /admin_menu.php` - Manage menu
- `GET /admin_tables.php` - Get tables & reservations
- `POST /admin_tables.php` - Manage tables
- `GET /admin_orders.php` - Get all orders
- `GET /admin_performance.php` - Get performance
- `GET /admin_reports.php` - Generate reports
- `GET /admin_settings.php` - Get settings
- `POST /admin_settings.php` - Update settings

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is for educational and demonstration purposes.

## 👨‍💻 Author

Built with Angular 21, PHP, and MySQL.

## 🎯 Future Enhancements

- [ ] Real-time WebSocket updates for orders
- [ ] Mobile responsive design improvements
- [ ] Kitchen display system (KDS)
- [ ] Customer-facing menu QR codes
- [ ] Inventory management
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Analytics dashboard with charts
- [ ] Export reports to PDF/Excel
- [ ] Cloud deployment guides

## 📞 Support

For issues or questions:
1. Check browser console for errors (F12)
2. Verify database connection
3. Ensure all SQL schemas are applied
4. Check API base URL configuration
5. Review this README thoroughly

---

**Version:** 1.0.0  
**Last Updated:** 2025-12-31  
**Angular:** 21  
**PHP:** 8+  
**MySQL:** 5.7+
