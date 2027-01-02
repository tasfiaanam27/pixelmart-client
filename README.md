# PixelMart — Digital Products Marketplace

**Create. Discover. Inspire.**

PixelMart is a digital marketplace where users can discover, purchase, and sell creative digital products. The platform provides dedicated experiences for buyers, sellers, and administrators, with product management, secure authentication, order processing, and AI-powered product recommendations.

## Live Application

- **Frontend:** https://pixelmart-client-ruby.vercel.app/
- **Backend API:** https://pixelmart-server-60zu.onrender.com

## Features

### Buyer
- Browse and explore digital products.
- Search and discover products.
- View detailed product information.
- Purchase digital products securely.
- Manage orders and profile information.
- Submit product reviews.
- Receive AI-powered product recommendations through a conversational assistant.

### Seller
- Apply to become a seller.
- Manage seller profiles.
- Create, update, and manage product listings.
- Upload product images and digital assets.
- Monitor sales and seller dashboard information.
- Manage customer reviews and product performance.

### Administrator
- Manage users and seller accounts.
- Review and manage product listings.
- Monitor orders and payments.
- Manage customer reviews.
- Access administrative dashboard information.

### AI Product Assistant
- Ask product-related questions using natural language.
- Receive recommendations based on marketplace products.
- Explore recommended products with images, prices, and product links.
- Interact through a conversational chat interface.

## Technology Stack

**Frontend**
- Next.js 16 (App Router)
- React
- TypeScript
- Tailwind CSS
- Better Auth
- Stripe integration

## Project Structure

```text
pixelmart-client/
├── public/
├── src/
│   ├── app/
│   │   ├── (application pages and routes)
│   │   └── layout.tsx
│   ├── components/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   └── (reusable components)
│   └── (supporting frontend modules)
├── package.json
├── next.config.ts
└── tsconfig.json
```

## Getting Started

### Prerequisites
- Node.js
- npm
- Access to the PixelMart backend API

### Installation

Clone the repository:

```bash
git clone https://github.com/tasfiaanam27/pixelmart-client.git
cd pixelmart-client
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root and configure the required environment variables.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Add any additional authentication or payment configuration required by your local setup. Never commit secret keys.

### Run Locally

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Production Build

```bash
npm run build
npm run start
```

## Backend Repository

The frontend communicates with the PixelMart Express API.

Backend repository: https://github.com/tasfiaanam27/pixelmart-server

## Deployment

The frontend is deployed using Vercel.

**Live URL:** https://pixelmart-client-ruby.vercel.app/

