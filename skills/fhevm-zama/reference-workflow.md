# Development workflow

**Rubric alignment:** “Hardhat template” in generic docs often means **`fhevm-hardhat-template`** / **`@fhevm/hardhat-plugin`** (see Secondary below). The **current full-stack Zama app layout** in this monorepo is **`fhevm-react-template`** (**Foundry + Next + `pnpm generate`**). Teach both when scope is unclear.

## Primary: `fhevm-react-template` (Foundry + Next + pnpm)

**Prefer this** for greenfield apps in this monorepo:

1. **Package manager**: `pnpm` workspaces (`package.json` `"workspaces": ["packages/*"]`).
2. **Contracts**: **Foundry** under `packages/foundry/` — `forge build`, `forge test`, **`forge-fhevm`** (see `foundry.toml`).
3. **Solidity**: `pragma` / `solc` / `evm_version` as in template (`^0.8.27`, **cancun** typical).
4. **Base config**: contracts inherit **`ZamaEthereumConfig`** from `@fhevm/solidity/config/ZamaConfig.sol` (see `packages/foundry/src/FHECounter.sol`).
5. **Frontend**: `packages/nextjs/` — **Next.js 15**, **`@zama-fhe/react-sdk`** + **`@zama-fhe/sdk`**, **wagmi**, **viem**, RainbowKit (`scaffold.config.ts` for networks).
6. **ABI + deployment addresses**: run **`pnpm generate`** (`scripts/generateTsAbis.ts`) so `packages/nextjs/contracts/<Name>.ts` merges ABI + per-chain addresses from Foundry **`out/`** and **`broadcast/`**.
7. **Run**: `pnpm start` (or filter `packages/nextjs`); deploy via `./scripts/deploy-localhost.sh` / `deploy-sepolia.sh` as in template README.

Details and version pins: [reference-fhevm-react-template.md](reference-fhevm-react-template.md).

## Secondary: Hardhat + `@fhevm/hardhat-plugin`

Use when extending **Hardhat-only** repos (`OTC-with-FHE/packages/fhevm-hardhat-template`, `private-uniswap/packages/hardhat`, etc.):

1. `import "@fhevm/hardhat-plugin";` first in `hardhat.config.ts`.
2. **Tests**: mock FHE — `fhevm.createEncryptedInput`, `fhevm.userDecryptEuint`, `fhevm.publicDecrypt`; gate with `fhevm.isMock`.
3. **CLI tasks**: `await fhevm.initializeCLIApi()` before encrypting.
4. Base contract: prefer **`ZamaEthereumConfig`** for parity with `fhevm-react-template`; **`SepoliaConfig`** remains valid for legacy tutorials.

## Large / IR builds

Some Hardhat projects use **`viaIR: true`** and low **`optimizer.runs`** for bytecode size — follow the repo you are editing.

## Legacy OTC frontend (`genabi`)

`OTC-with-FHE/packages/site` uses manual **`FhevmInstance`** + **`genabi.mjs`**. Treat as **legacy** relative to **`@zama-fhe/react-sdk` v3** unless the user asks for that stack.
