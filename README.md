# Ghayar | غيار

<p align="center">
  <strong>A Specialized Multi-Vendor Marketplace for Automotive Spare Parts</strong>
</p>

<p align="center">
  Find the right part, compare offers from different stores, and request hard-to-find parts — all through one dedicated marketplace.
</p>

<p align="center">
  <a href="README.md"><strong>English</strong></a> · <a href="README.ar.md">العربية</a>
</p>

---

## Overview

**Ghayar** is a specialized digital marketplace designed to connect car owners and workshops with spare-parts stores, suppliers, and importers in Yemen. It brings product discovery, store offers, special part requests, and order management together in one place.

Customers can search by part name, part number, or vehicle specifications, compare available offers, and request parts that are not listed. Stores and suppliers can showcase their products, manage availability, respond to requests, and process orders.

Ghayar is built specifically around the automotive spare-parts market rather than general-purpose classifieds.

## The Problem

Finding the correct spare part can require visiting several stores or contacting suppliers individually. Customers may have difficulty confirming availability, comparing prices and product conditions, checking warranty information, or determining whether a part is compatible with their vehicle. Finding a part that is not readily available can be even more difficult.

Ghayar aims to reduce this effort by bringing customers and suppliers into one organized marketplace, where product information and offers can be viewed and compared more easily.

## Project Objectives

- Make it easier to find automotive spare parts from multiple stores.
- Help customers compare price, condition, availability, warranty, and preparation time.
- Support part searches using vehicle information and part numbers.
- Provide a structured way to request unavailable parts and receive supplier quotations.
- Give stores and suppliers tools to manage listings, inventory, and orders.
- Improve transparency and organization in the spare-parts purchasing process.
- Provide a foundation that can be expanded as the marketplace grows.

## User Roles and Main Features

### Customers

- Register, sign in, and manage a personal profile.
- Save vehicles and manage their vehicle information.
- Search by part name, part number, or vehicle details.
- Browse product images, specifications, condition, price, availability, and warranty details.
- Compare offers from different stores.
- Add products to a shopping cart and place orders.
- Submit requests for parts that cannot be found in the catalog.
- Review and compare quotations submitted by suppliers.
- Track orders and submit eligible cancellation or return requests.
- Receive notifications about requests, offers, and orders.

### Stores and Suppliers

- Register and submit store information for review.
- Manage store details and contact information.
- Add, edit, and deactivate product listings.
- Upload product images and provide part numbers and descriptions.
- Set prices, product condition, stock status, warranty, and preparation time.
- Receive and process customer orders.
- Review part requests and submit quotations.
- Track order progress and store activity.

### Workshops

Workshops participate as professional buyers. They can search for parts, compare supplier offers, request unavailable items, place orders, track purchases, and save preferred suppliers.

The current project scope does not include workshop operations such as technician management, maintenance scheduling, service bookings, or workshop inventory management.

### Platform Administrators

The administration area is intended to support:

- User account and role management.
- Store registration and verification review.
- Vehicle and spare-parts catalog management.
- Product and inventory supervision.
- Monitoring orders, part requests, and supplier quotations.
- Handling cancellation, return, and dispute cases.
- Supervising payment records and financial operations.
- Managing notifications and viewing operational reports.

## How Ghayar Works

### 1. Find and Purchase an Available Part

1. The customer searches by part name, part number, or vehicle information.
2. Ghayar displays matching catalog items and offers from participating stores.
3. The customer reviews and compares price, condition, availability, and warranty details.
4. The customer selects an offer, adds it to the cart, and submits an order.
5. The relevant store receives the order and processes it.
6. The customer follows the order status through the platform.

### 2. Request a Part That Is Not Listed

1. The customer describes the required part and provides vehicle details when available.
2. The customer can add a part number, description, and supporting images.
3. The request is made available to relevant suppliers according to the platform's matching rules.
4. Suppliers review the request and submit quotations with price, condition, availability, warranty, and preparation details.
5. The customer compares the quotations and selects a suitable offer.
6. The purchase proceeds through the order workflow.

### 3. Manage a Store

1. A seller registers and submits store information.
2. The platform reviews the store information according to its verification process.
3. The seller creates product listings and updates stock information.
4. The seller receives orders and part requests.
5. The seller processes orders and submits quotations where appropriate.

## Project Scope

The first phase is planned to focus on the automotive spare-parts market in **Sana'a, Yemen**, with the possibility of expanding to other locations after evaluating the initial operation.

### Included in the Initial Scope

- A multi-vendor marketplace for automotive spare parts.
- Customer, seller, workshop, and administrator roles.
- Vehicle information and spare-parts catalog management.
- Search by part details and vehicle specifications.
- Store listings, inventory availability, and offer comparison.
- Requests for unavailable parts and supplier quotations.
- Shopping cart, order creation, and order tracking.
- Basic cancellation, return, and dispute workflows.
- Administration and operational reporting.

### Outside the Initial Scope

- A complete ERP or accounting system for stores.
- Workshop management, technician scheduling, or maintenance booking.
- Workshop stock and service management.
- Manufacturing or production management.
- Expansion to every vehicle type or automotive service in the first release.

Payment and delivery options will be selected according to field research, local availability, and operational partnerships. The project does not assume that an external payment gateway or delivery integration exists until it has been verified.

## Technology Stack

The proposed technology stack is:

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js | Web application and routing |
| UI | React | Interactive user interfaces |
| Language | TypeScript | Typed frontend development |
| Backend | Django | Server-side logic and application services |
| API | Django REST Framework | REST API development |
| Database | PostgreSQL | Relational data storage |
| Communication | REST API / JSON | Frontend-backend communication |
| Version Control | Git and GitHub | Source control and collaboration |
| UI/UX Design | Figma | Interface and experience design |

> This stack represents the project's selected technical direction. Specific versions and deployment services will be documented as implementation progresses.

## System Architecture

Ghayar follows a **Modular Monolith** approach. The backend is organized into clearly separated functional modules while remaining a single application in the initial phase. This keeps development and deployment manageable and provides room for future growth without introducing premature microservices complexity.

### High-Level Architecture

```mermaid
flowchart TB
    U[Customers / Workshops / Sellers / Administrators]
    FE[Next.js Frontend]
    API[Django REST Framework API]
    AUTH[Authentication and Authorization]
    CORE[Business Logic Modules]
    DB[(PostgreSQL Database)]
    EXT[External Services, if integrated]

    U --> FE
    FE --> API
    API --> AUTH
    API --> CORE
    CORE --> DB
    CORE --> EXT
```

### Main Backend Modules

The backend is planned to be organized around the following business areas:

- **Accounts:** users, profiles, authentication, and permissions.
- **Vehicles:** vehicle brands, models, engines, and saved vehicles.
- **Catalog:** part categories, master parts, reference numbers, and compatibility data.
- **Stores:** store profiles, verification, and workshop information.
- **Inventory:** seller listings, product images, prices, and availability.
- **Part Requests:** customer requests for parts not found in the catalog.
- **Quotes:** supplier quotations submitted in response to requests.
- **Orders:** carts, orders, order items, and order status history.
- **Payments:** payment records and financial operations, according to the approved payment model.
- **Returns:** cancellations, returns, and dispute handling.
- **Notifications:** in-app notifications and SMS records where applicable.
- **Administration:** platform management and reporting.

## Proposed Repository Structure

The following structure is a proposed organization for the codebase. Folder names and module boundaries may be adjusted during implementation.

```text
ghayar/
│
├── frontend/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── (buyer)/
│   │   ├── (seller)/
│   │   └── (admin)/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── products/
│   │   ├── vehicle-search/
│   │   ├── stores/
│   │   ├── inventory/
│   │   ├── part-requests/
│   │   ├── quotes/
│   │   ├── cart/
│   │   ├── orders/
│   │   └── profile/
│   │
│   ├── hooks/
│   ├── lib/
│   │   ├── api/
│   │   ├── utils/
│   │   └── validations/
│   ├── types/
│   ├── config/
│   └── public/
│
├── backend/
│   ├── config/
│   ├── apps/
│   │   ├── accounts/
│   │   ├── vehicles/
│   │   ├── catalog/
│   │   ├── stores/
│   │   ├── inventory/
│   │   ├── requests/
│   │   ├── quotes/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── returns/
│   │   ├── notifications/
│   │   └── dashboard/
│   ├── manage.py
│   └── requirements.txt
│
├── docs/
│   ├── proposal/
│   ├── analysis/
│   ├── design/
│   ├── diagrams/
│   ├── database/
│   ├── api/
│   └── testing/
│
├── .gitignore
└── README.md
```

## Database Overview

Ghayar uses **PostgreSQL** as its relational database. The proposed schema separates the master catalog from individual seller listings, allowing multiple stores to offer the same part while maintaining store-specific prices, availability, and warranties.

| Domain | Main Tables |
|---|---|
| Users and Accounts | `users` |
| Vehicle Catalog | `vehicle_brands`, `vehicle_models`, `vehicle_engines` |
| Spare-Parts Catalog | `part_categories`, `master_parts`, `part_cross_references`, `part_compatibilities` |
| Customer Vehicles | `user_saved_vehicles` |
| Stores and Workshops | `stores`, `workshops`, `workshop_favorite_suppliers` |
| Seller Inventory | `seller_inventory`, `seller_inventory_images` |
| Part Requests | `part_requests`, `part_request_items`, `part_request_images` |
| Supplier Offers | `seller_quotes` |
| Shopping Cart | `carts`, `cart_items` |
| Orders | `orders`, `order_items`, `order_status_logs` |
| Financial Operations | `wallets`, `transactions`, `payment_receipts`, `payout_requests` |
| Cancellations and Returns | `order_cancellations`, `return_requests`, `dispute_messages` |
| Notifications | `notification_templates`, `in_app_notifications`, `sms_logs` |

### Database Design Considerations

- Keep master part information separate from store-specific inventory listings.
- Use foreign keys and appropriate constraints to preserve relational integrity.
- Allow vehicle and engine details to be provided when known; avoid forcing customers to enter information they may not have.
- Treat vehicle compatibility as catalog data that must be maintained and verified, not as an unsupported guarantee.
- Define how a cart containing products from different stores is converted into store-specific orders.
- Keep a traceable history of order status changes and financial transactions.
- Apply strict access control to payment, payout, and dispute operations.

Detailed entity relationships, constraints, and field definitions will be maintained in the database documentation under `docs/database/`.

## Security and Reliability

The system design considers the following practices:

- Authentication and role-based authorization.
- Server-side validation of user input and business rules.
- Access restrictions for customer, seller, and administrator operations.
- Secure password hashing and protected configuration secrets.
- HTTPS in production environments.
- Validation of product, order, and payment state transitions.
- Audit records for important order and financial operations.
- Protection of personal and contact information.
- Regular testing of API permissions and critical workflows.

## Payments and Delivery

The initial payment and delivery workflow will be based on the options that are practical and verifiable in the local market. Cash on delivery may be considered for the first operating phase. Local transfer methods or other payment services may be evaluated after confirming their availability and operational requirements.

Delivery fees, delivery responsibilities, order handover, and payment verification will be defined as part of the business rules. No payment gateway or delivery provider is presented as integrated unless that integration has actually been implemented and tested.

## Development Approach

The project will be developed through staged activities, with each phase producing outputs that inform the next one.

| Phase | Main Activities |
|---|---|
| 1. Initiation | Define the problem, purpose, objectives, and project scope |
| 2. Research | Study the local market, stakeholders, and existing solutions |
| 3. Analysis | Specify business processes, functional requirements, and quality requirements |
| 4. Design | Prepare architecture, database models, diagrams, and UI/UX designs |
| 5. Implementation | Develop frontend features and backend modules |
| 6. Integration | Connect the frontend, API, database, and approved external services |
| 7. Testing | Test functionality, permissions, data integrity, and critical workflows |
| 8. Documentation | Maintain technical and academic documentation |
| 9. Evaluation | Evaluate the completed system and prepare the final presentation |

## Local Development Setup

The following is a general setup guide for the proposed technology stack. Adjust paths, environment variable names, and commands to match the actual repository configuration.

### Prerequisites

- Node.js and npm compatible with the selected Next.js version.
- Python compatible with the selected Django version.
- PostgreSQL.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/USERNAME/ghayar.git
cd ghayar
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Configure the frontend API address in `.env.local`, using the variable name expected by the application. For example:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

### 3. Backend Setup

Open a separate terminal and move to the backend directory:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
venv\Scripts\activate
```

On Linux or macOS:

```bash
source venv/bin/activate
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

Configure the environment variables and PostgreSQL connection in the backend environment file. Example values:

```env
DEBUG=True
SECRET_KEY=replace-with-a-local-secret
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/ghayar_db
ALLOWED_HOSTS=localhost,127.0.0.1
```

Run database migrations and create an administrator account:

```bash
python manage.py migrate
python manage.py createsuperuser
```

Start the Django development server:

```bash
python manage.py runserver
```

> The commands above are a starting point, not a guarantee that the current codebase is already configured this way. Follow the actual project settings and dependency files when implementation is in place. Never commit real passwords, secret keys, or production environment files.

## Testing

Testing should cover the main user journeys and important system rules, including:

- Registration, login, and role permissions.
- Store registration and verification workflows.
- Part search and vehicle-related filtering.
- Product compatibility information and listing details.
- Inventory and availability updates.
- Part requests and supplier quotations.
- Cart behavior across different stores.
- Order creation and status transitions.
- Cancellation, return, and dispute workflows.
- Payment record verification and financial transaction integrity.
- Frontend-backend API integration.
- Security, usability, and performance of critical workflows.

## Project Roadmap

The following checklist represents the planned work. Items should be marked complete only after they have been implemented and verified.

- [ ] Complete market research and stakeholder interviews.
- [ ] Finalize the project requirements and initial scope.
- [ ] Complete system analysis and business rules.
- [ ] Finalize the database schema and ER diagram.
- [ ] Complete the system architecture and interface designs.
- [ ] Set up the frontend and backend foundations.
- [ ] Implement authentication and role-based permissions.
- [ ] Develop vehicle data and the spare-parts catalog.
- [ ] Develop store profiles and seller inventory.
- [ ] Implement search and product filtering.
- [ ] Implement part requests and supplier quotations.
- [ ] Develop the cart and order workflows.
- [ ] Implement notifications and administration tools.
- [ ] Implement and test cancellation and return workflows.
- [ ] Test the system and validate the main user journeys.
- [ ] Prepare deployment and final project documentation.

## Project Documentation

The project documentation is expected to include:

- Project proposal, problem definition, objectives, and scope.
- Stakeholder analysis and existing-system review.
- Functional and non-functional requirements.
- Business rules and use-case specifications.
- System context and process diagrams.
- Activity, sequence, and state diagrams where appropriate.
- Class diagram and entity relationship diagram (ERD).
- System architecture and database dictionary.
- API documentation.
- UI/UX designs and prototypes.
- Test plan, test cases, and test results.

These materials will be organized under the `docs/` directory as they are produced.

## Academic Information

| Item | Details |
|---|---|
| Project Name | Ghayar – غيار |
| Project Type | Graduation Project |
| Specialization | Information Systems |
| Faculty | Faculty of Computer Science and Information Technology |
| University | Sana'a University |
| Initial Geographic Focus | Sana'a, Yemen |
| Status | In Development |

**Team Members:** To be added.  
**Academic Supervisor:** To be added.

---

<p align="center">
  <strong>Ghayar | غيار</strong><br />
  Making automotive spare-parts shopping easier, clearer, and more reliable.
</p>
