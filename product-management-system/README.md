# Product Management System

A full-stack Product Management System built to match the supplied Spring Boot mini-project specification.

## Technology
- Java 21, Spring Boot 3.5.7
- Spring Web REST API
- Spring Data JPA / Hibernate
- MySQL 8
- HTML5, Bootstrap 5, Vanilla JavaScript (`fetch()`)

## Features
- Create, list, view by ID, update and delete products.
- Product fields: ProductID, ProductName, Category, Price, Quantity.
- Price validation: greater than 0.00; quantity validation: zero or greater.
- Reports: minimum price, category, and top-stock products.
- Low-stock and out-of-stock badges (low stock is quantity 1–5).
- Responsive dashboard, summary cards, search, edit modal and delete confirmation.
- Database persistence through MySQL; no mock-array data store.

## Run on Windows
1. Install JDK 21, MySQL 8, and Maven (or import the project as an Existing Maven Project in Spring Tools / STS).
2. Start the MySQL service.
3. Open `src/main/resources/application.properties` and replace `YOUR_MYSQL_PASSWORD` with your MySQL root password. Keep the database name `product_management`.
4. In Spring Tools, right-click the project → **Maven → Update Project**.
5. Run `ProductManagementApplication.java` → **Run As → Spring Boot App**.
6. Open `http://localhost:8080`.

Hibernate creates/updates the `Products` table automatically (`ddl-auto=update`). The database is created automatically if the MySQL user has permission.

## REST API
Base URL: `/api/v1/products`

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| POST | `/api/v1/products` | Create product | 201 |
| GET | `/api/v1/products` | List products | 200 |
| GET | `/api/v1/products/{productId}` | Get one product | 200 |
| PUT | `/api/v1/products/{productId}` | Update product | 200 |
| DELETE | `/api/v1/products/{productId}` | Delete product | 204 |
| GET | `/api/v1/products/reports/price?minPrice=500` | Minimum price report | 200 |
| GET | `/api/v1/products/reports/category?category=Electronics` | Category report | 200 |
| GET | `/api/v1/products/reports/top-stock?limit=5` | Top stock report | 200 |

### Example POST / PUT JSON
```json
{
  "productName": "Wireless Mouse",
  "category": "Electronics",
  "price": 799.00,
  "quantity": 25
}
```

## MySQL verification
```sql
USE product_management;
SHOW TABLES;
DESCRIBE Products;
SELECT * FROM Products;
```

## Project structure
```
src/main/java/com/gourav/productmanagement/
  controller/ProductController.java
  dto/ProductDTO.java
  entity/Product.java
  exception/GlobalExceptionHandler.java
  exception/ResourceNotFoundException.java
  repository/ProductRepository.java
  service/ProductService.java
  service/ProductServiceImpl.java
  ProductManagementApplication.java
src/main/resources/
  application.properties
  static/index.html
  static/css/style.css
  static/js/app.js
```

## Notes
- Bootstrap and Bootstrap Icons are loaded from public CDNs, so the browser needs internet access for those visual assets.
- The MySQL password is intentionally not included in the ZIP. Configure it locally before running.
- This project does not include authentication/login because it is not part of the supplied Product Management System specification.
