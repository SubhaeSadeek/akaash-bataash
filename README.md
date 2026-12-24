# 🎉 EventHive – Assignment 2

> ## Introduction
>
> This project is meant to understand and apply technolgies that will ultimately build a backend applicaton. This is for **Event & Ticket Booking Platform** which is _a scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization._

### Live Link: [event-hive backend Project](https://event-hive-snowy-seven.vercel.app/)

## 🛠️ Technology Stack & Architectural Rules

- **Node.js**
- **TypeScript**
- **Express.js**
- **optional**
- **PostgreSQL**
- **bcrypt**
- **jsonwebtoken**
- **Error Handling**

## 👥 User Roles & Permissions

| Role          | Allowed Actions                                                                                                                                                                                                                                                          |
| :------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **attendee**  | • Register and log in<br>• Browse and search events (all events are publicly visible; there is no draft/published state)<br>• Book tickets for events (with automatic available seat validation & price calculation)<br>• View own booking history & cancel own bookings |
| **organizer** | • All attendee permissions, **except** booking tickets for their own events (rejected with `403`)<br>• Create, update, and delete their own organized events                                                                                                             |

## 🗄️ Database Schema Design

### Table 1: `users`

| Field        | Constraint / Rules                                               | Description                                              |
| :----------- | :--------------------------------------------------------------- | :------------------------------------------------------- |
| `id`         | Primary Key                                                      | Unique identifier for each account                       |
| `name`       | Required                                                         | Full display name of the user                            |
| `email`      | Unique, Required                                                 | Unique login email address                               |
| `password`   | Required                                                         | Hashed password string (**never returned in responses**) |
| `role`       | Default: `attendee`, Required, must be `attendee` or `organizer` | Access control role                                      |
| `created_at` | Auto Timestamp                                                   | Account creation timestamp                               |
| `updated_at` | Auto Timestamp                                                   | Last update timestamp                                    |

### Table 2: `events`

| Field             | Constraint / Rules                                    | Description                                                                                                       |
| :---------------- | :---------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------- |
| `id`              | Primary Key                                           | Unique identifier for each event                                                                                  |
| `title`           | Required                                              | Headline title of the event                                                                                       |
| `description`     | Required                                              | Detailed description of the event                                                                                 |
| `category`        | Required                                              | Category tag (e.g., `tech`, `music`, `workshop`)                                                                  |
| `date`            | Required                                              | Scheduled date and time                                                                                           |
| `location`        | Required                                              | Venue location or online link                                                                                     |
| `total_seats`     | Required, must be greater than 0                      | Maximum ticket capacity                                                                                           |
| `available_seats` | Required, never below 0 and never above `total_seats` | Current available seats (initialized equal to `total_seats` on create; recalculated on updates, see Update Event) |
| `price`           | Required, must be 0 or greater, decimal with 2 places | Price per single ticket                                                                                           |
| `organizer_id`    | Foreign Key (References `users.id`), Required         | Links the event to the organizing user                                                                            |
| `created_at`      | Auto Timestamp                                        | Event creation timestamp                                                                                          |
| `updated_at`      | Auto Timestamp                                        | Event update timestamp                                                                                            |

### Table 3: `bookings`

| Field            | Constraint / Rules                                                 | Description                                                                                                                                                  |
| :--------------- | :----------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | Primary Key                                                        | Unique identifier for each booking                                                                                                                           |
| `event_id`       | Foreign Key (References `events.id`), Required                     | Links the booking to the event. Cancelled bookings are removed together with their event (cascade delete). Events with confirmed bookings cannot be deleted. |
| `attendee_id`    | Foreign Key (References `users.id`), Required                      | Links the booking to the attending user                                                                                                                      |
| `tickets_booked` | Required, must be greater than 0                                   | Number of seats reserved                                                                                                                                     |
| `total_price`    | Required, decimal with 2 places                                    | Automatically calculated as `tickets_booked * event.price`                                                                                                   |
| `status`         | Default: `confirmed`, Required, must be `confirmed` or `cancelled` | Booking state                                                                                                                                                |
| `created_at`     | Auto Timestamp                                                     | Booking creation timestamp                                                                                                                                   |
| `updated_at`     | Auto Timestamp                                                     | Booking update timestamp                                                                                                                                     |

## 🌐 API Endpoints Specification (10 Endpoints)

#### 1. User Registration

- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public

#### 2. User Login

- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public

### 🔹 Events Module

#### 3. Create Event

- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` role only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

#### 4. Get All Events (With Optional Search Query)

- **Endpoint:** `GET /api/v1/events` (or `GET /api/v1/events?search=TypeScript`)
- **Access:** Public

#### 5. Get Single Event by ID

- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public

#### 6. Update Event

- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event; any other user gets `403`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required).

#### 7. Delete Event

- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

#### 8. Book Event Tickets

- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

#### 9. Get User Bookings

- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (any authenticated user; returns only the bookings of `req.user.id`, newest first)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

#### 10. Cancel Booking

- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (any authenticated user, attendee or organizer, who owns the booking)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

## 📂 Production-Ready Folder Structure

Example structure for a **feature-based layered/moduler architecture** (`route` → `controller` → `service` → `repository`). Adjust or add files as needed:

```text
├── README.md
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   └── error.middleware.ts
    ├── utils/
    └── modules/
        ├── auth/
        ├── event/
        └── booking/

```

Each module contains its own `route`, `controller`, `service`, and other nedded files.

## Conslusion

- This is a project on `Bakckend` introduction.
- It enhnced **understanding and practical application** of `node.js`, `express.js`, `jwt web token`, `bcrypt` and very introduction on how `postgreSQL` can be integrated in JS.
- It also makes us aware of **REST API**
- We learned to make server, made API to interect with client and server and also with Database ,here in NeonDB service.
