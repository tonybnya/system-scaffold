# System Design Reference

A comprehensive, lightweight web guide containing structured topics and patterns for system design interview preparation.

## 📖 Topics Covered

- **Core Concepts:** Fundamentals of distributed systems.
- **API Design:** REST, GraphQL, gRPC, and standard patterns.
- **API Design Practice:** Practical, real-world examples and mocks.
- **Data Modeling:** SQL, NoSQL, Schemas, and Sharding.
- **Common Patterns:** Architecture and system design patterns.
- **Key Technologies:** Redis, Kafka, ZooKeeper, and other critical infrastructure.

## 🛠️ Tech Stack

- **Frontend:** Vanilla HTML, CSS, JavaScript
- **Build Tool:** Vite (configured for multi-page application bundling)

## 🚀 Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
3. **Build the project:**
   ```bash
   npm run build
   ```
   *Note: The built assets and optimized pages will be output to the `dist` footprint.*
4. **Preview the production build:**
   ```bash
   npm run preview
   ```

## 🌐 Deployment

This project is fully ready for deployment on **Vercel** with Zero Config:
1. Push your repository to GitHub (or another supported Git provider).
2. Import the repository into your Vercel dashboard.
3. Vercel automatically detects the Vite framework, runs `npm run build`, and stages the `dist` directory.
