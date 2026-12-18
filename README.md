# CoreCraft Grocery

Mobile-first online grocery storefront for Dhaka, built for the CoreCraft Solutions Frontend Developer assessment.

The goal is simple: customers on slow mobile networks should find products quickly and check out in under a minute.

![Home](docs/screenshots/home.png)

## Features

- Grocery product catalog from DummyJSON
- Prices converted to BDT
- DummyJSON authentication with a convenient demo alias
- Custom Express API for delivery slots, coupons, and orders
- Persistent cart with Zustand + localStorage
- Saved delivery profile for faster repeat checkout
- One-page mobile checkout
- Delivery slot picker with full-slot handling
- Coupon validation and automatic coupon removal when cart changes
- My Orders page with order history
- Loading skeletons, retry states, empty states, and inline validation

## Tech Stack

### Client

- React + TypeScript
- Vite
- Tailwind CSS
- Zustand
- TanStack Query
- React Router

### Server

- Node.js
- Express
- CORS
- Mock JSON file persistence

### Tooling

- concurrently
- Postman for API testing

## Quick Start

### Prerequisites

- Node.js 20+
- npm 10+
- Git

### Install

```bash
npm run install-all
```

### Run frontend + backend together

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Backend health check:

```text
http://localhost:5000/api/health
```

### Production build

```bash
npm run build
```

## Demo Login

Use:

```text
Username: newaz
Password: 123456
```

This is a demo alias. It still performs a real DummyJSON auth request, then personalizes the session.

Any valid DummyJSON account also works, for example:

```text
Username: emilys
Password: emilyspass
```

## API Endpoints

Base URL:

```text
http://localhost:5000/api
```

| Method | Endpoint            | Description                      |
| ------ | ------------------- | -------------------------------- |
| GET    | `/health`           | API health check                 |
| GET    | `/delivery-slots`   | Generate delivery slots          |
| GET    | `/coupons`          | List available coupons           |
| POST   | `/coupons/validate` | Validate coupon against subtotal |
| POST   | `/orders`           | Create order                     |
| GET    | `/orders?userId=1`  | Fetch orders for a user          |

## Business Rules

- Minimum order: ৳500
- Free delivery: orders of ৳1500 or more
- Delivery fee below free-delivery threshold: ৳49
- Delivery timezone: Asia/Dhaka
- Delivery window: 9:00 AM to 10:00 PM
- Slot duration: 1 hour
- Earliest slot: at least 2 hours from now
- Full slots cannot be selected
- Payment method: cash on delivery

### Available Coupons

| Code        | Discount       | Minimum Subtotal |
| ----------- | -------------- | ---------------- |
| `WELCOME50` | ৳50 flat       | ৳500             |
| `SAVE10`    | 10% up to ৳100 | ৳800             |
| `BIG150`    | ৳150 flat      | ৳1500            |

## Screenshots

### Login

![Login](docs/screenshots/login.png)

### Home

![Home](docs/screenshots/home.png)

### Checkout

![Checkout](docs/screenshots/checkout.png)

### My Orders

![Orders](docs/screenshots/orders.png)

## Decisions

### Assumptions

1. **Currency conversion**  
   DummyJSON prices are treated as USD and converted using:

   ```text
   1 USD = 120 BDT
   ```

2. **Free delivery threshold**  
   The brief says “free above ৳1500”. I implemented this as **৳1500 or more** to avoid a confusing edge case where a cart exactly at ৳1500 still asks for more money.

3. **Delivery fee**  
   The brief does not specify the delivery fee below ৳1500. I assumed a realistic Dhaka grocery fee of **৳49**.

4. **Delivery window**  
   Delivery starts at 9:00 AM and ends at 10:00 PM. The last slot is 9:00 PM to 10:00 PM.

5. **Mock persistence**  
   Orders are stored in a local JSON file instead of a real database. This keeps the assessment focused on frontend UX and business rules.

6. **Demo auth alias**  
   DummyJSON only accepts its own seeded users. The `newaz / 123456` demo alias maps to a real DummyJSON auth call and preserves the real DummyJSON user id for order history.

7. **Product filtering**  
   The catalog uses DummyJSON grocery products and filters out prohibited terms such as alcohol and pork to keep the storefront appropriate.

### Key Decisions & Why

#### 1. Vite React SPA + Express API

I used a React SPA instead of Next.js because the assessment is frontend-focused and the required custom API is small. A separate Express server keeps the API boundary clear and easy to review.

#### 2. TanStack Query for slow networks

Product, slot, and coupon data are cached with TanStack Query. This reduces unnecessary refetching and makes navigation feel faster on slow mobile connections.

#### 3. Zustand persistence for cart and session

The cart, auth session, and delivery profile are persisted to localStorage. If a user refreshes, loses connection, or accidentally closes the tab, they do not lose their progress.

#### 4. Checkout selections are not persisted

Delivery slots expire and coupon eligibility depends on the live cart. Persisting those selections could create stale or invalid checkout state, so they are kept in memory only.

#### 5. Minimum order applies to subtotal before discount

A coupon can reduce the payable amount below ৳500, but only if the original subtotal already meets the ৳500 minimum. This protects the business baseline while still allowing marketing discounts.

#### 6. Coupon revalidation when cart changes

If the cart subtotal drops below a coupon’s minimum, the coupon is automatically removed and the user sees a clear explanation.

#### 7. Earliest available slot is preselected

To support checkout under a minute, the earliest available slot is selected automatically. The user can still change it.

#### 8. Deterministic mock slot capacity

Some slots are intentionally full using deterministic mock logic. This makes the full-slot edge case reproducible during review.

#### 9. Server-side order validation

The server validates minimum order, delivery slot, coupon, customer details, and totals. The client is not trusted blindly.

#### 10. Mobile-first checkout UX

The checkout is one page with a sticky place-order bar, saved address prefill, coupon chips, slot picker, and clear inline errors. This directly addresses the old site’s checkout drop-off problem.

### Edge Cases Handled

- Coupon drops payable total below ৳500: allowed if subtotal is at least ৳500.
- Cart drops below coupon minimum: coupon is removed with a notice.
- Selected slot becomes full: server rejects and UI asks for another slot.
- No delivery slots left today: tomorrow slots are shown.
- Empty cart checkout: friendly empty state.
- Invalid Bangladeshi phone number: inline validation.
- API failure: retry states instead of blank screens.
- Slow product loading: skeleton cards instead of layout shift.

## What I Would Improve With More Time

- Replace mock JSON storage with PostgreSQL or MongoDB.
- Add real slot capacity tracking and decrement capacity after orders.
- Add server-side product price source of truth instead of trusting client-mapped BDT prices.
- Add payment gateway integration.
- Add order status timeline: pending, confirmed, packed, out for delivery, delivered.
- Add PWA/offline support for unstable mobile networks.
- Add Bangla localization.
- Add unit, integration, and E2E tests.
- Add CI for lint, typecheck, build, and tests.
- Deploy frontend and backend with environment-based configuration.
- Add secure token refresh and stronger session handling.
- Run a full accessibility and performance audit.

## Project Structure

```text
corecraft-grocery/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   └── types/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── constants/
│   │   ├── data/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   └── package.json
├── docs/
│   └── screenshots/
├── package.json
└── README.md
```

## Author

MH Newaz
