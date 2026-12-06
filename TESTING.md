# Testing

All tests were done in the browser (with the Network panel open), in Postman for the API, and MySQL queries for the database. Each test was run on the local version and again on the deployed version.

The tests are grouped by the categories the assignment requires.

## 1. Primary User Workflows

| Test | Expected result | Local | Live |
|------|-----------------|-------|------|
| New customer: browse the menu, add cookies, open the cart, go to checkout (redirected to login), sign up, place the order | Redirected to login, then back to checkout with the cart intact. The confirmation shows an order number and total | Pass | |
| Returning customer: log in, open My Orders, open an order | The order shows the correct items and total | Pass | Pass |

## 2. Form Validation

| Test | Expected result | Local | Live |
|------|-----------------|-------|------|
| Log in with empty fields, a malformed email, and a wrong password | Each shows a clear message. The first two send no request | Pass | |
| Sign up with empty fields, a short username, a bad email, a short password, mismatched passwords, and an email already in use | Each is rejected with a clear message | Pass | |
| Try to order more than 12 of one cookie | Rejected with a message | Pass | Pass |

## 3. Data Creation and Retrieval

| Test | Expected result | Local | Live |
|------|-----------------|-------|------|
| Sign up, log out, then log in again | The account was saved and login works | Pass | |
| Place an order, log out, close the browser, and log back in | The order is still listed with the right items and total | Pass | |
| Log in as a second user | Only that user's own orders are shown | Pass | Pass |

## 4. Updating Data

| Test | Expected result | Local | Live |
|------|-----------------|-------|------|
| Cancel a placed order, then refresh the page | The status stays Cancelled and the Cancel button is gone | Pass | |

## 5. Navigation

| Test | Expected result | Local | Live |
|------|-----------------|-------|------|
| Click through the nav links, then use Back and Forward | Pages change without a full reload, the cart is kept, and the current link is highlighted | Pass | |
| Refresh on a routed page such as `/cookies/3` | The page reloads correctly | Pass | |
| Open `/checkout` while logged out, then log in | Redirected to login, then returned to checkout | Pass | |

## 6. API Behavior

Tested in Postman.

| Request | Expected result | Local | Live |
|---------|-----------------|-------|------|
| `POST /auth/register` with a new user, then again with the same user | `201`, then `409` | Pass | |
| `POST /auth/login` with valid, wrong, and missing credentials | `200` with a session cookie, `401`, and `400` | Pass | |
| `GET /auth/me` while logged in and while logged out | `200`, then `401` | Pass | |
| `POST /orders` with valid items, then with an empty list or a quantity over 12 | `201`, then `400` | Pass | |
| `GET /orders/:id` for your own order, another user's order, and a missing order | `200`, `403`, and `404` | Pass | |
| `PATCH /orders/:id` with `{"status":"cancelled"}` twice | `200`, then `409` | Pass | |
| `GET` on a path that does not exist | `404` with a JSON error | Pass | |

## 7. Authentication and Protected Functionality

| Test | Expected result | Local | Live |
|------|-----------------|-------|------|
| Call a protected API route in Postman with no login (bypassing the interface) | `401`. The backend enforces login, not just the interface | Pass | |
| Log in as a second user and open the first user's order page | An Access Denied page appears and the user stays logged in | Pass | |
| Log out, then request `/auth/me` or reload | `401` and the interface shows logged out | Pass | |

## 8. Error Conditions

| Test | Expected result | Local | Live |
|------|-----------------|-------|------|
| Open `/cookies/99`, `/my-orders/9999`, and `/banana` | A clear not-found message with links back | Pass | |
| Open checkout with an empty cart, and My Orders with no orders | A friendly empty message | Pass | |
| Stop the backend, then try to log in | "Could not reach the server. Please try again." | Pass | n/a |

## 9. Responsive Design

| Test | Expected result | Local | Live |
|------|-----------------|-------|------|
| View every page at phone, tablet, and desktop widths | No sideways scrolling, the cookie table becomes cards on phones, and buttons are easy to tap | Pass | |

## 10. Repository Check

| Test | Expected result | Result |
|------|-----------------|--------|
| `git ls-files \| grep -i env` | Only the `.env.example` files are listed | |