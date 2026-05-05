# FHEVM architecture (agent reference)

## On-chain

- **Ciphertexts** are represented as opaque **handles** (encoded as `bytes32` in the ABI for many return types). The EVM never executes “decrypt to plaintext” inside user-defined logic.
- **Homomorphic CPU** (FHE coprocessor semantics) evaluates programs expressed via `FHE.*` library calls; developers reason in terms of those operations, not circuit wiring.
- **Access control lists** on handles determine who may **request user decryption** or move ciphertexts between contracts.

## Off-chain

- **Input**: User runs WASM/crypto in browser or CLI → produces **external handles** + **input proofs** bound to contract address and user key material.
- **Decryption**:
  - **User decryption**: EIP-712–authorized flows; **`@zama-fhe/react-sdk`** (`useAllow`, `useUserDecrypt`) or Hardhat `userDecryptEuint`.
  - **Public / verified reveal**: depends on **`@fhevm/solidity` version** (oracle callbacks, KMS verify). Follow pinned library + template, not copied snippets from another release.

## Why proofs exist

`FHE.fromExternal` verifies that ciphertext was produced correctly for this chain/contract/user context and was not substituted mid-flight.

## Network config contracts

Inherit **`ZamaEthereumConfig`** from `@fhevm/solidity/config/ZamaConfig.sol` for new work (see **`fhevm-react-template/packages/foundry/src/FHECounter.sol`**). **`SepoliaConfig`** remains valid for older Hardhat-only examples. Mismatch between config type, chain, and `@fhevm/solidity` version → runtime verification failures.
