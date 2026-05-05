# FHEVM frontend apps in this monorepo

## Canonical (most recent Zama stack)

| Project | Path | Stack |
|---------|------|--------|
| **fhevm-react-template** | **`fhevm-react-template/packages/nextjs/`** | Next.js 15, **`@zama-fhe/react-sdk` v3**, **`@zama-fhe/sdk`**, wagmi, viem, RainbowKit; contracts in **`packages/foundry/`** with **`ZamaEthereumConfig`** |

Use this as the **default** when the user asks for a “modern” or “latest” FHEVM app: **`pnpm generate`** for ABIs/addresses, **`useFHECounterWagmi`**-style hooks as a blueprint.

## Other references (older or alternate stacks)

| Project | Client / UI path | Notes |
|---------|------------------|--------|
| **OTC-with-FHE** | `OTC-with-FHE/packages/site/` | Legacy **`FhevmInstance`** + `genabi`; still useful for manual EIP-712 flow |
| **DripPay** | `DripPay/frontend/` | Separate frontend next to `contract/` |
| **journey** | `journey/vote-app/` | Vite + CDN relayer bundle |
| **RWA-compliance-hook** | `RWA-compliance-hook/frontend/` | Frontend beside contracts |
| **zama-compliance-hook** | `zama-compliance-hook/frontend/` | Same layout as RWA hook |
| **private-uniswap** | `private-uniswap/packages/frontend/` | Monorepo frontend + Hardhat |
| **Uniquity** | `Uniquity/frontend/` | Frontend + `contracts/`, `indexer/` |
| **marc** | `marc/sdk/` | TS SDK / agents; contracts in `marc/contracts/` |

## How agents should use this list

1. **Default** to **`fhevm-react-template`** for contract + frontend versions and **`ZamaEthereumConfig`**.
2. Reuse the same flows: **encrypt** → **write** with proof → **read handle** → **allow / userDecrypt** (via **react-sdk** hooks on modern stack).
3. Keep **ABI + addresses** synced via **`generateTsAbis.ts`** pattern when using Foundry broadcasts.

## Finding more

Search for `@zama-fhe/react-sdk` or `useEncrypt` in `packages/nextjs`, or `createEncryptedInput` in older packages.
