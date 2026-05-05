# Examples index

Concrete references inside this repository (exclude `openzeppelin-confidential-contracts/` vendored clone when copying).

## Canonical (latest Zama stack)

| Topic | Location |
|-------|----------|
| **FHE counter + `ZamaEthereumConfig`** | `fhevm-react-template/packages/foundry/src/FHECounter.sol` |
| **Next.js + `@zama-fhe/react-sdk` v3** | `fhevm-react-template/packages/nextjs/hooks/fhecounter-example/useFHECounterWagmi.tsx` |
| **ABI + chain addresses generation** | `fhevm-react-template/scripts/generateTsAbis.ts` → `packages/nextjs/contracts/` |
| **Deploy scripts** | `fhevm-react-template/scripts/deploy-localhost.sh`, `deploy-sepolia.sh` |

## Hardhat / legacy monorepo examples

| Topic | Location |
|-------|----------|
| Minimal counter (Hardhat, older configs may use `SepoliaConfig`) | `OTC-with-FHE/packages/fhevm-hardhat-template/contracts/FHECounter.sol` |
| Hardhat mock test | `OTC-with-FHE/packages/fhevm-hardhat-template/test/FHECounter.ts` |
| Manual `FhevmInstance` + EIP-712 demo | `OTC-with-FHE/packages/site/` (`useFhevm`, `useFHECounter`, `FhevmDecryptionSignature`) |
| Vite + CDN relayer | `journey/vote-app/` (`src/fhe.ts`, `src/ui/App.tsx`) |
| Encrypted voting (patterns vary by Sol version) | `journey/vote-app/contracts/SimpleVoting.sol` |
| ERC7984 token | `private-uniswap/packages/hardhat/contracts/tokens/ConfidentialToken.sol` |
| ERC7984 Hardhat tests | `private-uniswap/packages/hardhat/test/ERC7984.ts` |
| `publicDecrypt` + retries | `private-uniswap/packages/hardhat/test/helpers/privacypool.helpers.ts` |
| Hook + `fromExternal` | `private-uniswap/packages/hardhat/contracts/PrivacyPoolHook.sol` |
| `allowTransient` payments | `marc/contracts/ConfidentialUSDC.sol` |

Use **`fhevm-react-template`** first for **versions** and **architecture**; fall back to Hardhat/Vite paths when the user’s repo matches those layouts.
