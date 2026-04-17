<<<<<<< HEAD
<<<<<<< HEAD
=======
# coincrop
=======
# coincop
>>>>>>> 02a7fcb (first commit)

This project is a decentralized Crypto Payment Gateway consisting of a Next.js frontend, an Express/Node.js backend, and a Hardhat-based smart contract environment.

## Installation Guide

To run this project, you need to install the dependencies for all three environments: Frontend, Backend, and Smart Contracts (Web3).

### Prerequisites
- Node.js (v18+)
- npm or yarn
- PostgreSQL (if running the backend locally)

### 1. Frontend (Root Directory)
The frontend is built with Next.js and Tailwind CSS.
Run the following in the root directory (`/`):
```bash
npm install
```

**Key Frontend Dependencies installed:**
- `next`
- `react`, `react-dom`
- `ethers`, `viem`, `wagmi` (for Web3 interactions)
- `@rainbow-me/rainbowkit`, `web3modal` (Wallet Connect schemas)
- `tailwindcss`, `@headlessui/react`, `framer-motion` (UI)
- `@tanstack/react-query`

### 2. Backend (`/backend`)
The backend is an Express server handling wallet auth, KYC verification, and PostgreSQL database connections.
Navigate to the backend directory and install:
```bash
cd backend
npm install
```

**Key Backend Dependencies installed:**
- `express`, `cors`
- `pg` (PostgreSQL client)
- `ethers`
- `jsonwebtoken`, `uuid`
- `multer` (File uploads)
- `node-fetch`, `xml2js`, `adm-zip`

### 3. Smart Contracts (`/web3`)
The smart contracts are managed using Hardhat.
Navigate to the web3 directory and install:
```bash
cd web3
npm install
```

**Key Web3 Dependencies installed:**
- `hardhat`, `@nomicfoundation/hardhat-toolbox`
- `@openzeppelin/contracts`
- `dotenv`

## Running the Project

After installing all the dependencies in their respective folders:

1. **Start the Local Blockchain (Web3)**:
   ```bash
   cd web3
   npm run node
   # In a new terminal:
   npm run deploy:localhost
   ```

2. **Start the Backend**:
   ```bash
   cd backend
   npm run migrate # Ensure DB is set up
   npm run dev
   ```

<<<<<<< HEAD
## Final Code Instruction

If you download the final source code then you can follow the following instructions to run the Dapp successfully

#### PINATA IPFS

```
  OPEN: PINATA.CLOUD
  URL:https://pinata.cloud/
```

#### reown

```
  OPEN: WALLET CONNECT
  URL: https://docs.reown.com/cloud/relay
```

#### FORMSPREE

```
  OPEN: FORMSPREE
  URL: https://formspree.io/
```

#### ALCHEMY

```
  OPEN: ALCHEMY.COM
  URL: https://www.alchemy.com/
```