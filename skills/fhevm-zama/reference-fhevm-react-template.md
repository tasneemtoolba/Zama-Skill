# `fhevm-react-template` (canonical reference in this monorepo)

When generating **new** FHEVM work, **default** to the layout, versions, and patterns in:

`fhevm-react-template/`

It is the **most up-to-date** end-to-end stack in this workspace: **Foundry** contracts + **Next.js** + **@zama-fhe/react-sdk** (v3) + **wagmi** + **viem**.

## Repository layout

| Area | Path |
|------|------|
| Solidity (Forge) | `packages/foundry/src/` — contracts inherit **`ZamaEthereumConfig`** |
| Foundry config / deps | `packages/foundry/foundry.toml` — `@fhevm-solidity`, `forge-fhevm`, Soldeer remappings |
| Next.js app | `packages/nextjs/` — RainbowKit, Scaffold config, Tailwind/DaisyUI |
| ABI + addresses → TS | Root `scripts/generateTsAbis.ts` → `packages/nextjs/contracts/*.ts` |
| Deploy | `./scripts/deploy-localhost.sh`, `./scripts/deploy-sepolia.sh` (after `pnpm generate`) |

## Solidity base contract (default)

Match **`packages/foundry/src/FHECounter.sol`**:

```solidity
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

contract MyContract is ZamaEthereumConfig {
```

Use **`SepoliaConfig`** only when intentionally aligning with **older Hardhat-only** tutorials or an existing repo that already uses it.

## Pinned versions (check template before copying exact numbers)

Read **`packages/foundry/foundry.toml`** `[dependencies]` for **`@fhevm-solidity`** (e.g. `0.11.x`) and **`packages/nextjs/package.json`** for:

- `@zama-fhe/react-sdk`
- `@zama-fhe/sdk`
- `wagmi`, `viem`, `@rainbow-me/rainbowkit`

Bump **only** in lockstep with upstream Zama / template releases.

## Frontend hooks (v3 SDK)

Reference **`packages/nextjs/hooks/fhecounter-example/useFHECounterWagmi.tsx`**:

- **`useEncrypt`** — encrypt inputs before `useWriteContract`
- **`useAllow`** / **`useIsAllowed`** — EIP-712 / credentials for decryption
- **`useUserDecrypt`** — decrypt handles returned from `useReadContract`
- **`wagmi`** (`useAccount`, `useReadContract`, `useWriteContract`, `useChainId`)

Avoid assuming **legacy** `FhevmInstance` + manual `FhevmDecryptionSignature` unless the user targets **`OTC-with-FHE/packages/site`**.

## Monorepo commands (from template root)

- `pnpm contracts:build` — `forge build`
- `pnpm contracts:test` — `forge test`
- `pnpm start` — Next dev server
- `pnpm generate` — regenerate `packages/nextjs/contracts/` from Foundry `out/` + `broadcast/`
