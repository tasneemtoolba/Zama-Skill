---
name: fhevm-zama
description: >-
  End-to-end Zama FHEVM development using the latest monorepo layout (fhevm-react-template):
  Foundry + ZamaEthereumConfig, forge-fhevm tests, Next.js with @zama-fhe/react-sdk v3,
  wagmi, viem. Also covers Hardhat + @fhevm/hardhat-plugin for legacy repos.
  Browser FHE ("fhevmjs") maps to @zama-fhe/react-sdk / @zama-fhe/sdk and legacy FhevmInstance +
  relayer SDK—not a separate product name.
  Interprets short product requests ("confidential voting", private auction, ERC-7984)
  into FHE.fromExternal, FHE.allow, FHE.select without requiring the user to name APIs.
  Use when the user mentions FHEVM, Zama, fhevmjs, confidential contracts, @zama-fhe/sdk, or
  ZamaEthereumConfig.
disable-model-invocation: false
---

# FHEVM (Zama) for AI coding agents

## Portability

Copy this **`fhevm-zama/`** folder into **`~/.cursor/skills/`** (or your tool’s skill directory)—**no dependency on this git repo**. Patterns stand alone.

Paths like **`fhevm-react-template/...`** or **`OTC-with-FHE/...`** are **optional** deep references when this monorepo is present; agents can implement from **`SKILL.md`** + **`reference-*.md`** without checking out those trees.


## Default deliverable (read this first)

**Users can give a short, non-technical description** (e.g. *"With fhevm-zama, write me a confidential voting contract using FHEVM"*). They do **not** need to name `fromExternal`, `FHE.allow`, file names, or types.

**The agent must:**

0. **Scaffolding default (critical):** unless the user explicitly says "use/modify this existing repo/template", create a **new standalone project directory** for the requested dapp (contracts + frontend + scripts + docs).  
   - Do **not** default to editing `fhevm-react-template/` in place.  
   - Use `fhevm-react-template` as a **reference architecture/version source**, not as the destination project directory.  
   - Only perform in-template edits when the user explicitly requests working inside that template.

1. **Infer** the FHEVM design (events, roles, `euint*` widths, `FHE.fromExternal` at boundaries, `FHE.allow` / `FHE.allowThis` / `FHE.allowTransient` as needed, `FHE.select` for secret conditionals, public vs user decryption for results).
2. **Unless the user explicitly opts out** (e.g. *"Solidity only"*, *"no frontend"*, *"no tests"*), **always deliver all of:**
   - **Contracts** — Base config **`ZamaEthereumConfig`** from `@fhevm/solidity/config/ZamaConfig.sol` (same as **`fhevm-react-template/packages/foundry/src/FHECounter.sol`**). Use **`SepoliaConfig`** only when matching an existing Hardhat-only codebase.
   - **Tests** — **`fhevm-react-template`**: Foundry + **`forge-fhevm`** (`pnpm contracts:test`). **Hardhat repos**: `@fhevm/hardhat-plugin` with `createEncryptedInput` → call → `userDecryptEuint` / `publicDecrypt`; mock-guarded (`fhevm.isMock`); happy path + one failure path.
   - **Frontend** — **Default:** mirror **`fhevm-react-template/packages/nextjs`**: **`@zama-fhe/react-sdk`** + **`@zama-fhe/sdk`**, **wagmi**, **viem**, RainbowKit; regenerate **`packages/nextjs/contracts/`** via **`pnpm generate`**. Older stacks: [reference-frontend-apps.md](reference-frontend-apps.md).
   - **Deploy** — Template: `./scripts/deploy-localhost.sh` / `deploy-sepolia.sh` + **`pnpm generate`**. Hardhat: `hardhat.config` networks + deploy script / `hardhat-deploy`.

3. **Not** ask the user for low-level API choices unless the product is ambiguous; **pick sensible defaults** and state them in a one-line summary.
4. If the user provides no project name, pick a descriptive default directory name from the product request (e.g. `confidential-voting-fhevm`) and proceed.

**Validation (mandatory gate):** run **`pnpm contracts:build && pnpm contracts:test`** (Foundry template) **or** **`npx hardhat compile && npx hardhat test`**; for Next frontends **`pnpm next:build`** / **`pnpm start`** per template.

- Do **not** mark a project as finished until contract compile/test commands are run and pass.
- If tooling is missing (e.g. `forge` not installed) or infra is unavailable, report it explicitly as a **blocker** and provide exact install/run commands.
- Never present "done" without either:
  1) passing command outputs, or
  2) an explicit blocker section with next actions.

This skill ships **no bundled CI**—correctness is proven by **your** compile/test/build runs on generated output.

## Natural-language examples (user → scope)

| User says | Agent delivers (default) |
|-----------|---------------------------|
| *"Confidential voting using FHEVM"* | Ballot / tally contract, tests with encrypted votes, UI: session lifecycle, encrypted vote, decrypt where allowed. |
| *"Confidential ERC-20 / token"* | ERC-7984-oriented design via `@openzeppelin/confidential-contracts` when appropriate, tests + UI for transfer/balance handles. |
| *"Private auction / sealed bid"* | Contract using FHE ops within constraints, tests + UI to submit encrypted bid and any reveal phase. |

## Topic coverage (requirements map)

| Requirement | Where |
|-------------|--------|
| FHE architecture on-chain | [reference-architecture.md](reference-architecture.md), Mental model below |
| Project layout / Foundry / pnpm | [reference-fhevm-react-template.md](reference-fhevm-react-template.md), [reference-workflow.md](reference-workflow.md) |
| Hardhat (legacy / alternate) | Hardhat section below + [reference-testing.md](reference-testing.md) |
| `euint8` … `eaddress` | [reference-solidity.md](reference-solidity.md) |
| Arithmetic, compare, `FHE.select` | Solidity rules below |
| `FHE.allow`, `FHE.allowTransient` | Solidity rules below |
| Input proofs / `fromExternal` | Solidity rules below |
| User decryption (EIP-712) | Frontend sections + [reference-frontend.md](reference-frontend.md) |
| Public decryption | Public decryption flow below + [reference-testing.md](reference-testing.md) |
| Browser / `@zama-fhe/react-sdk` | [reference-frontend.md](reference-frontend.md), [reference-frontend-apps.md](reference-frontend-apps.md) |
| Testing | [reference-testing.md](reference-testing.md) |
| Anti-patterns | Anti-patterns table below |
| ERC-7984 / OZ Confidential | [reference-erc7984.md](reference-erc7984.md) |

## What FHEVM is (one paragraph)

Developers write Solidity that operates on **encrypted handles** (`euint*`, `ebool`, …). The chain runs homomorphic operations on ciphertexts; **cleartext never appears on-chain** except where you explicitly verify decryption proofs or use user decryption off-chain. Wallets encrypt inputs off-chain; contracts ingest them via `FHE.fromExternal` + `bytes` **input proofs**.

## Mental model

| Layer | Responsibility |
|--------|----------------|
| Contract | Homomorphic ops, access control with `FHE.allow` / `FHE.allowThis`, optional public reveal APIs per pinned `@fhevm/solidity` |
| Relayer / SDK | `@zama-fhe/sdk`, relayer; decryption proofs vary by release |
| Frontend / CLI | **v3:** `useEncrypt`, `useWriteContract`, `useUserDecrypt`, `useAllow` (react-sdk). **Hardhat CLI:** `fhevm.createEncryptedInput` after `initializeCLIApi()` |

Default inheritance: **`ZamaEthereumConfig`** (see **`fhevm-react-template`**). Use **`SepoliaConfig`** only for legacy parity.

## Canonical workflow: `fhevm-react-template` (reference baseline)

**Primary reference:** `fhevm-react-template/` — **pnpm**, **Foundry** (`packages/foundry/`), **Next.js** (`packages/nextjs/`), **`@zama-fhe/react-sdk`** + **`@zama-fhe/sdk`**.

By default, agents should **replicate this layout in a new project folder** instead of mutating the template repository directly.

1. **Contracts**: Solidity **`^0.8.27`**, **`evm_version = cancun`**, inherit **`ZamaEthereumConfig`**.
2. **Build / test**: `pnpm contracts:build`, `pnpm contracts:test` (Forge + **forge-fhevm**).
3. **Frontend hooks**: see **`packages/nextjs/hooks/fhecounter-example/useFHECounterWagmi.tsx`**.
4. **ABI + addresses**: `pnpm generate` (`scripts/generateTsAbis.ts` → `packages/nextjs/contracts/`).
5. **Deploy + dev**: `./scripts/deploy-localhost.sh` or `deploy-sepolia.sh`, then `pnpm start`.

Full detail: [reference-fhevm-react-template.md](reference-fhevm-react-template.md), [reference-workflow.md](reference-workflow.md).

## Hardhat workflow (alternate / legacy repos)

1. **Dependencies**: `@fhevm/solidity`, `@fhevm/hardhat-plugin`, `ethers`, `hardhat` ≥ 2.26, Node ≥ 20.
2. **Config**: `import "@fhevm/hardhat-plugin";` first in `hardhat.config.ts`.
3. **Compile / test**: `npx hardhat compile`; mock tests with `fhevm.isMock`, `createEncryptedInput`, `userDecryptEuint`, `publicDecrypt`.
4. **CLI tasks**: `await fhevm.initializeCLIApi()` before encrypting.

Example package: `OTC-with-FHE/packages/fhevm-hardhat-template`.

## Solidity rules agents must follow

### Imports and base contract

```solidity
import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

contract Example is ZamaEthereumConfig {
```

Match **`@fhevm/solidity`** version to **`fhevm-react-template/packages/foundry/foundry.toml`** (or the target repo’s lockfile).

### Contract naming conventions (required)

Use strict, collision-safe naming conventions for readability and long-term maintenance:

- **Custom errors**: always end with `Error` (e.g. `BallotClosedError`, `NotCreatorError`).
- **Events**: always end with `Event` (e.g. `BallotClosedEvent`, `VoteCastEvent`).
- Never reuse the same base identifier for both an error and an event.
- Keep naming consistent across emit/revert usage and tests.
- Prefer specific names over generic ones (e.g. `UnauthorizedCallerError` vs `Unauthorized`).

These conventions are mandatory for generated contracts and examples.

### External encrypted inputs

User-provided ciphertext enters the contract only through typed externals + proof:

```solidity
function op(externalEuint32 enc, bytes calldata inputProof) external {
    euint32 x = FHE.fromExternal(enc, inputProof);
    // ... use x in FHE ops
}
```

### After creating or updating encrypted values

- **`FHE.allowThis(value)`** — contract keeps using `value` in later txs.
- **`FHE.allow(value, addr)`** — grant `addr` user decryption rights for that handle.
- **`FHE.allowTransient(value, addr)`** — short-lived access for **callbacks** (e.g. token hooks forwarding handles); common in ERC-7984-style transfers.

Missing `allowThis` after writes is a frequent revert source.

### Plain constants inside FHE

Use `FHE.asEuint32(1)` (etc.), not raw Solidity literals, when mixing with `euint*`.

### Conditional updates

Use **`FHE.select(condition, a, b)`** with comparisons like **`FHE.eq`**, **`FHE.lt`**. Example: encrypted voting tally (pattern from this repo’s `SimpleVoting`):

```solidity
euint32 one = FHE.asEuint32(1);
s.yesVotes = FHE.add(s.yesVotes, FHE.select(FHE.eq(v, yes), one, FHE.asEuint32(0)));
```

### Public / verified reveal (version-specific)

On-chain verification of decrypted bundles **differs by `@fhevm/solidity` major/minor** (e.g. oracle `requestDecryption` + callback vs older helpers). **Do not** paste reveal code from another release—follow the **pinned** library and Zama docs for your template version.

Off-chain: **`fhevm.publicDecrypt`** in Hardhat mock tests; browser: **`@zama-fhe/sdk`** patterns from **`fhevm-react-template`**.

### View functions

Returning **`euint`* from `view`** functions is normal — callers receive **handles** (e.g. `bytes32`), not cleartext. Never assume you can `if (euint …)` branch on decrypted meaning inside the contract.

## TypeScript / Hardhat testing

```typescript
import { ethers, fhevm } from "hardhat";
import { FhevmType } from "@fhevm/hardhat-plugin";

const enc = await fhevm
  .createEncryptedInput(contractAddress, signer.address)
  .add32(1)
  .encrypt();

await contract.connect(signer).increment(enc.handles[0], enc.inputProof);

const handle = await contract.getCount();
const clear = await fhevm.userDecryptEuint(
  FhevmType.euint32,
  handle,
  contractAddress,
  signer,
);
```

Use **`add8` / `add16` / `add32` / `add64`** to match the Solidity `externalEuint*` type.

**Guard tests**: `if (!fhevm.isMock) this.skip()` for mock-only suites; `if (fhevm.isMock) this.skip()` for Sepolia-only suites.

Full patterns: [reference-testing.md](reference-testing.md).

## Frontend (browser)

**Stack-independent:** Next, Vite, or ethers-only are all valid—see [reference-frontend.md](reference-frontend.md#scaffolding-a-test-or-demo-frontend) for the full **scaffolding checklist** (skill default: always ship a minimal UI unless opted out) and the original **numbered steps** (stack, chain, artifacts, wallet, hooks, minimal UI).

**Library / layout default:** use **`fhevm-react-template`** for **`ZamaEthereumConfig`**, **`@zama-fhe/react-sdk` v3**, **wagmi**, **viem**, and **`pnpm generate`**. **Alternate patterns:** manual **`FhevmInstance`** + **`FhevmDecryptionSignature`** (`OTC-with-FHE/packages/site`), Vite + CDN (`journey/vote-app`).

Index: [reference-frontend-apps.md](reference-frontend-apps.md). Full guide: [reference-frontend.md](reference-frontend.md) (title: *Frontend integration (fhevmjs / instance)*).

### Solidity `interface` / ABI

For **ERC-7984** and other standards, use the published interfaces from `@openzeppelin/confidential-contracts` or your generated TypeChain/ethers ABI. The frontend always talks to the contract via **ABI + address**; encrypted returns are still handles until `userDecrypt`.

## ERC-7984 and OpenZeppelin Confidential Contracts

ERC-7984 is the **confidential fungible token** interface: encrypted balances, **`confidentialTransfer(to, handle, proof)`**, handles returned by **`confidentialBalanceOf`**. Production implementations live in **`@openzeppelin/confidential-contracts`** (install same major line as `@fhevm/solidity`). A minimal custom token in this workspace wraps `ERC7984`:

- `private-uniswap/packages/hardhat/contracts/tokens/ConfidentialToken.sol` — extends `ERC7984`, mints with `FHE.asEuint64(amount)`.

Wrapping with ERC-20, hooks, and extensions: follow OpenZeppelin’s confidential token docs; use **`FHE.allowTransient`** on transfer paths so receivers/spenders can consume handles.

Details: [reference-erc7984.md](reference-erc7984.md).

## Anti-patterns (high signal)

| Mistake | Fix |
|--------|-----|
| Branching on encrypted values as if plain | Use `FHE.select` / comparisons that return `ebool`, chain ops |
| No `FHE.allowThis` after state update | Add after each write that must persist |
| Wrong `add*` on client vs contract type | Align `add32` with `externalEuint32`, etc. |
| Expecting `view` to leak cleartext | You get handles; decrypt off-chain with ACL |
| Tests against Sepolia without deploy | Load `deployments.get` and use live-only suites |
| Swallowing decryption errors in CI | Retry + `evm_mine` when Relayer lags (see `privacypool.helpers.ts`) |

## Optional templates in this skill

- [templates/FHECounter.pattern.sol](templates/FHECounter.pattern.sol) — minimal increment counter
- [templates/hardhat-test.pattern.ts](templates/hardhat-test.pattern.ts) — encrypt + call + `userDecryptEuint`

## Further reading (progressive disclosure)

- **`fhevm-react-template` (canonical):** [reference-fhevm-react-template.md](reference-fhevm-react-template.md)
- Architecture: [reference-architecture.md](reference-architecture.md)
- Solidity API: [reference-solidity.md](reference-solidity.md)
- Workflow (Foundry + Hardhat): [reference-workflow.md](reference-workflow.md)
- Testing: [reference-testing.md](reference-testing.md)
- Frontend (react-sdk v3 + legacy): [reference-frontend.md](reference-frontend.md)
- Frontend apps index: [reference-frontend-apps.md](reference-frontend-apps.md)
- ERC-7984 / OZ: [reference-erc7984.md](reference-erc7984.md)
- Examples index: [examples.md](examples.md)

When unsure, default to **`fhevm-react-template/`** for **versions and architecture reference only** (not as in-place destination); use **`OTC-with-FHE`**, **`private-uniswap/packages/hardhat`**, or **`journey/vote-app`** only when matching those stacks.
