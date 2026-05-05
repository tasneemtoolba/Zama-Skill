# Testing FHEVM contracts

## Foundry (`fhevm-react-template`)

For **`packages/foundry/`** with **`forge-fhevm`**, use **`forge test`** / **`pnpm contracts:test`** as wired in the template. Follow **`forge-fhevm`** docs for FHE-aware Forge runners—patterns differ slightly from Hardhat’s **`fhevm`** global.

## Hardhat: Mock vs live

| Environment | `fhevm.isMock` | Typical use |
|-------------|------------------|-------------|
| Hardhat default | `true` | Fast unit tests with local mock |
| Sepolia + deploy | `false` | Integration / smoke tests |

Gate suites explicitly:

```typescript
before(async function () {
  if (!fhevm.isMock) {
    console.warn("Mock-only suite");
    this.skip();
  }
});
```

Reverse the condition for Sepolia-only files.

## Encrypt in tests

```typescript
const encrypted = await fhevm
  .createEncryptedInput(contractAddress, user.address)
  .add64(amountBigIntAsNumber) // use add8/add16/add32/add64 to match Sol type
  .encrypt();

await contract.connect(user).fn(encrypted.handles[0], encrypted.inputProof);
```

## User decrypt in tests

```typescript
import { FhevmType } from "@fhevm/hardhat-plugin";

const handle = await contract.getEncryptedThing();
const clear = await fhevm.userDecryptEuint(
  FhevmType.euint32,
  handle,
  contractAddress,
  signer,
);
```

## Public decrypt

Used when contract path marked handles publicly decryptable:

```typescript
const record = await fhevm.publicDecrypt([handle as `0x${string}`]);
const value = record.clearValues[handle];
```

Retry pattern (Relayer timing): loop with `evm_mine` — see `private-uniswap/.../test/helpers/privacypool.helpers.ts` (`decryptPublicHandles`, `PUBLIC_DECRYPT_ATTEMPTS`).

## Initial state

Uninitialized encrypted storage often compares equal to **`ethers.ZeroHash`** when read as handle (`FHECounter` tests in template).

## Sepolia integration test checklist

1. Deploy: `npx hardhat deploy --network sepolia`.
2. Fund deployer account.
3. Long timeouts (`this.timeout`) — decryption round-trips are slow.
4. Load deployment: `await deployments.get("FHECounter")`.
