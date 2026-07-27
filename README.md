# Defy Investigation Dashboard

A comprehensive blockchain investigation and visualization dashboard built with **Next.js 14**, **Tailwind CSS**, and **React Flow**.

## Features

- **Auth & Dashboard:** Secure login and dashboard interface with Redux Toolkit for state management.
- **Multichain Investigation Graph:** Visualize wallet transactions and relationships across multiple blockchains (Ethereum, BSC, Polygon, etc.) in a single, unified graph.
- **Interactive Nodes:** Drag-and-drop nodes, click to view transaction details, and save your custom graph layouts.
- **Token Filtering:** Filter the graph to see transactions for specific tokens.
- **Risk Analysis:** Automatic color-coding and tagging of wallets based on risk status (safe, risky, neutral).

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS + shadcn/ui inspired components
- **State Management:** Redux Toolkit
- **Graph Visualization:** `@xyflow/react` (React Flow)

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Visit `http://localhost:3000` to log in and start exploring investigations.
