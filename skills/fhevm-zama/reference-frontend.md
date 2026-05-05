# Frontend integration (fhevmjs / instance)

This skill stays **stack-independent**: a valid frontend may be **Next.js**, **Vite**, or another wallet + ethers setup. When **unsure which libraries or repo layout to use**, default to **`fhevm-react-template`** for **versions and structure**:

- **Contracts:** `import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol"` (not legacy **`SepoliaConfig`** unless you are extending an old Hardhat-only repo).
- **App:** **`@zama-fhe/react-sdk`** + **`@zama-fhe/sdk`**, **wagmi**, **viem**, RainbowKit; **`pnpm generate`** for ABI + per-chain addresses from Foundry `out/` + `broadcast/`.

You can still follow **OTC-with-FHE** (`FhevmInstance`, `genabi.mjs`), **journey/vote-app** (Vite + CDN SDK), or others—see [reference-frontend-apps.md](reference-frontend-apps.md).

---

## Scaffolding a test or demo frontend

**Skill default:** when building a **new** FHEVM project from a general user prompt, **always** add a minimal frontend alongside contracts and tests unless the user opted out.

Keep **`fhevm-react-template`** in mind for **up-to-date imports** (e.g. **`ZamaEthereumConfig`** on-chain; **`@zama-fhe/react-sdk`** + wagmi on the app)—but the **numbered steps stay the canonical checklist** for any stack.

1. **Stack:** Next.js or Vite + **`ethers` v6** + the same **`@fhevm/*`** browser packages as the official template. **Pick a reference app** from [reference-frontend-apps.md](reference-frontend-apps.md) (OTC site, **`fhevm-react-template`**, **`journey/vote-app`**, DripPay, compliance hooks, private-uniswap, Uniquity, marc SDK).

2. **Chain:** Point wallet at **Sepolia** or **local Hardhat / Anvil** (31337); extend **`useFhevm`** allowed chain IDs if needed.

3. **Artifacts → app:** After **`hardhat deploy`**, run a small script (e.g. **`genabi.mjs`**) to emit **contract ABI + `chainId → address` maps** into **`packages/site/abi/`** so the UI resolves the deployed contract.

4. **Wallet:** EIP-1193 provider (`ethereum` / MetaMask); optional readonly provider for **`view`** calls that only need handles.

5. **Hooks pattern:** Copy the structure of **`useFHECounter`**:
   - refresh encrypted handle from contract (`getCount`-style views),
   - **Write:** **`createEncryptedInput(contract, user).add*(plain).encrypt()`** then **`contract.method(handle, inputProof)`**,
   - **Decrypt:** **`FhevmDecryptionSignature.loadOrSign`** then **`instance.userDecrypt(...)`**,
   - guards for stale chain/signer and long-running **`encrypt()`**.

6. **Minimal UI:** Connect button → inputs for plaintext operands → “Submit” → progress text → optional “Decrypt result” using saved handle.

**Addendum — official template today (`fhevm-react-template`):** Step 3’s **intent** also applies with Foundry: run **`pnpm generate`** so **`packages/nextjs/contracts/`** picks up **`out/`** + **`broadcast/`**. Step 5’s **intent** can be implemented with **`useFHECounterWagmi`** (**`useEncrypt`**, **`useWriteContract`**, **`useUserDecrypt`**, **`useAllow`**) instead of manual **`FhevmInstance`**—same flows, different hooks.

---

## Encrypt transaction inputs (manual instance pattern)

When using **`FhevmInstance`** (not react-sdk):

```typescript
const input = instance.createEncryptedInput(contractAddress, userAddress);
input.add32(plainValue); // align add8/16/32/64 with Solidity externalEuint*
const enc = await input.encrypt();
await contract.method(enc.handles[0], enc.inputProof);
```

Encryption is CPU-heavy; yield the UI thread (`setTimeout`) before **`encrypt()`** if the interface freezes.

---

## Read encrypted `view` functions

Callers receive **handles** (often **`bytes32`**), not cleartext—decrypt only through allowed SDK paths.

---

## CLI parity (Hardhat)

Hardhat **`fhevm`** mirrors browser encryption for tasks — call **`await fhevm.initializeCLIApi()`** before **`createEncryptedInput`** in scripts.

---

## Deeper reference

- Canonical template detail: [reference-fhevm-react-template.md](reference-fhevm-react-template.md)
- App index: [reference-frontend-apps.md](reference-frontend-apps.md)
