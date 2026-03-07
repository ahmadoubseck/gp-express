# **App Name**: GP Express

## Core Features:

- User Management: User authentication and profile management with distinct roles for Clients and GPs, including profile creation, editing, and secure login/logout.
- Trip Listings: GP trip posting feature allowing GPs to list available trips with details such as date, departure and arrival cities, accepted item types, and pricing. Clients can browse and filter these trips.
- Automated Pricing: Price calculation feature that automatically calculates the price based on the selected GP's rates, item type, and weight entered by the client.
- Secure Payments: Secure payment system integration (e.g., Stripe) to facilitate payments between clients and GPs. Include transaction history and payment confirmation.
- Order Tracking: Order history and package tracking system, enabling clients to view their past orders and track the status of their current shipments.
- Rating and Reviews: Rating and review system for GPs to build trust and ensure quality. Clients can leave ratings and reviews after the package delivery.

## Style Guidelines:

- Primary color: Use a warm, inviting green (#4CAF50) to convey trust and reliability.
- Secondary color: A light grey (#F5F5F5) for backgrounds to ensure readability and reduce visual clutter.
- Accent: A bright blue (#2196F3) for interactive elements and call-to-action buttons to draw user attention.
- Clean and readable sans-serif fonts for all text elements to ensure accessibility for users with varying levels of tech literacy.
- Simple and intuitive icons for navigation and key features, ensuring easy understanding for all users.
- Mobile-first, responsive design with clear sections and minimal clutter to optimize usability on smaller screens.
- Subtle animations for transitions and feedback to enhance user experience without overwhelming the user.

## Original User Request:
Create a mobile application called "GP Express", which connects clients (in Europe or Senegal) with transporters called GP (people who travel between Europe and Senegal).

Main features:

Home screen with two buttons: "Send a Package" or "Offer a Transport"

User profile system with two roles: Client or GP

Each GP can post available trips, with date, departure and arrival cities, types of accepted items, and pricing (e.g. iPhone = €30, envelope = €15, etc.)

Clients can select a GP, enter the type of item and weight, and see the calculated price automatically

Integration of a secure payment system (e.g. Stripe)

Order history and basic package tracking system

Rating and review system for GPs after delivery

Simple and accessible interface, designed for users who may not be tech-savvy

The app must be responsive, mobile-first, and compatible with both Android and iOS. Use Firebase for the database, authentication, and push notifications.
  