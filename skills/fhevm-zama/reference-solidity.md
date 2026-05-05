# Solidity FHE API — concise reference

## Types (non-exhaustive)

| Solidity type | Role |
|---------------|------|
| `euint8`, `euint16`, `euint32`, `euint64` | Encrypted integers |
| `ebool` | Encrypted boolean |
| `eaddress` | Encrypted address (when exposed by API) |
| `externalEuint*` | Calldata wrapper for user ciphertext + proof pairing |

**`eaddress`:** use when you need a confidential **address-sized** field handled homomorphically—same **`FHE.allow` / `allowThis`** patterns as other ciphertexts. At inputs, use whatever **`externalE*`** proof-bearing type your pinned **`@fhevm/solidity`** exposes for that bridge (same idea as **`externalEuint32`**).

Match integer width to domain needs and to frontend `.add8`/`.add64` helpers.

## Essential imports

**Default base type** (match **`fhevm-react-template`** / current Zama examples):

```solidity
import {FHE, euint64, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

contract Example is ZamaEthereumConfig {
```

Use **`SepoliaConfig`** only for legacy Hardhat tutorials or existing codebases that already inherit it.

## Construction

- `FHE.asEuint32(0)` — encrypted zero constant (adjust width).
- `FHE.fromExternal(externalEuint32 enc, bytes calldata proof)` — verified external input.

## Arithmetic / logic

- `FHE.add`, `FHE.sub`, `FHE.mul` (as supported for type).
- Comparisons return **`ebool`**: `FHE.eq`, `FHE.lt`, `FHE.gt`, etc.
- Branching: **`FHE.select(ebool cond, euintX ifTrue, euintX ifFalse)`** — both branches evaluated homomorphically; avoid trying to `if (plain)` on secrets.

## Access control

- `FHE.allowThis(euintX x)` — persist permission for this contract.
- `FHE.allow(euintX x, address a)` — user decryption / delegated use by `a`.
- `FHE.allowTransient(euintX x, address a)` — transient delegation (callbacks, pull payments, token paths).

## Public disclosure

- `FHE.makePubliclyDecryptable(euintX x)` — opt-in to public decryption workflow.
- `FHE.toBytes32(...)` — emit handle for off-chain decryption helpers.

**Version note:** On-chain verification of decryption proofs (**`FHE.checkSignatures`**, **`requestDecryption`**, oracle callbacks) **changes between `@fhevm/solidity` releases**. Follow the **pinned** library for your project (see `fhevm-react-template/packages/foundry/foundry.toml` or Hardhat lockfile)—do not copy gas-level API from an older blog post.

## Anti-patterns

- Using **`require`** on encrypted comparison directly — use `FHE.select` or structured reveals with proofs.
- Returning encrypted values from functions without setting **allow** for intended decryptors.

Consult `@fhevm/solidity` release notes for newly added operations in your pinned version.
