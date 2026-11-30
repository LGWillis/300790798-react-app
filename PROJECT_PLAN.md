# Project Plan

This project is meant to provide users with a smooth, responsive experience when shopping and purchasing 
cookies as well as creating and logging into an account. It's my passion to one day own a small bakery or buisness, so this full-stack application should serve me, and anyone who visits my website, well in the future when I decide to pursue this path.

## Problem Statement and Target User

Rio Grande residents can't view and buy the cookies I am selling online. The primary target user is those in the Rio area wishing to shop for cookies online.

## MVP and Stretch Goals

Users should be able to log into their account, view available cookie options, and add them to their cart for a future purchase. Users will be able to create their account once I am finished with the MVP. Some ideas that I want to include in the future include actually allowing customers to order cookies by entering a payment method or providing recommendations for cookies they would like to see on the menu. These features would be added whenever the website actually becomes operational.

## User stories

1. "As a student at Rio Grande, I want to be able to create an account so that I can purchase cookies next time I visit the website."
2. "As a Rio Grande resident, I want to be able and view the available cookies so that I can add them to my cart."
3. As a online consumer in the Rio area, I want to add multiple cookies to my cart so that I can try different varieties."

## Data Model

Entity: users,   Fields: id, username, email, password_hash   
Entity: cookies,   Fields: id, name, price
Entity: orders,   Fields: id, userid, total, created_at
Entity: order_items.  Fields: id, order_id, cookie_id, quantity, unit_price

One user has many orders and each order belongs to one user; One order has many order items; 
One cookie shows up in many order items

## Views, Routes, User Flow

The user will see the home screen first, which describes who I am and the available cookie flavors. They would then either view the cookie menu to add cookies to their cart, or login/create an account. Trying to place an order while not logged in redirects them to the login page. They can then place an order and view that order in the "My orders" section. After all of this, they can log out if they wish.

Route: /   User reads about me and the cookie lineup
Route: /cookies   User can browse the flavors, descriptions, prices, and add/remove cookies from their cart.
Route: /cookies/:id    User views one cookie details and can adjust quantity
Route: /order    Review the cart and selected cookies, total count, and price
Route: /register   User creates an account
Route: /login   User enters login credentials and signs in
Route: /checkout   User reviews order and can place order
Route: /my-orders/:id   User sees past order items and total
Route *   URL matches nothing, users sees a message

## API Endpoints

POST    Path: /auth/register
POST    Path: /auth/login
POST    Path: /auth/logout
GET     Path: /auth/me      Protected
POST    Path: /orders       Protected
GET     Path: /orders       Protected
GET     Path: /orders/:id   Protected
GET     Path: /

## Milestones

Adding account registration, ensuring the app is production ready, and hosting it so other people can use it
are my main milestones.
Some risks include the database connection dropping on the hosted database and potential price drift between cookies.js and the cookies table. I can reduce these risks by switching to a connection pool while making my app production ready, which reconnects automatically, and ensuring the server is the authority on prices, so the confirmation screen shoes the server's totals.