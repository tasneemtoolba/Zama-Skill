# ERC-7984 and OpenZeppelin Confidential Contracts

## Standard purpose

**ERC-7984** defines **confidential ERC-20–like** tokens:

- Balances are encrypted handles; **`confidentialBalanceOf`** returns `bytes32`-compatible handle, not a public uint256.
- Transfers use **`confidentialTransfer(address to, bytes32 encryptedAmountHandle, bytes inputProof)`** (exact signature may vary slightly by implementation — follow imported interface).
- Mint/burn operate on encrypted amounts (`euint64` typical for fungible quantity).

## OpenZeppelin package

Install **`@openzeppelin/confidential-contracts`** aligned with your `@fhevm/solidity` major version. It ships audited reference implementations, extensions (hooks, wrappers), and test utilities.

**Foundry:** `fhevm-react-template/packages/foundry/foundry.toml` pins **`@openzeppelin-confidential-contracts`** via git rev — copy that pattern when using Forge + Soldeer in new projects.

This workspace’s minimal wrapper (not the full OZ source tree):

Remappings vary by repo (`@openzeppelin/confidential-contracts/...` vs `openzeppelin-confidential-contracts/...`). Illustrative constructor:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {Ownable, Ownable2Step} from "@openzeppelin/contracts/access/Ownable2Step.sol";
import {ERC7984} from "@openzeppelin/confidential-contracts/token/ERC7984/ERC7984.sol";

contract ConfidentialToken is ZamaEthereumConfig, ERC7984, Ownable2Step {
    constructor(address owner, uint64 amount, string memory name_, string memory symbol_, string memory tokenURI_)
        ERC7984(name_, symbol_, tokenURI_)
        Ownable(owner)
    {
        euint64 encryptedAmount = FHE.asEuint64(amount);
        _mint(owner, encryptedAmount);
    }
}
```

Path reference: `private-uniswap/packages/hardhat/contracts/tokens/ConfidentialToken.sol`.

## Testing transfers (mock)

See `private-uniswap/packages/hardhat/test/ERC7984.ts`:

- `createEncryptedInput(tokenAddress, owner.address).add64(amount).encrypt()`
- Call **`confidentialTransfer`** with handle + proof
- Assert custom errors (e.g. `ERC7984ZeroBalance`) using chai matchers

## `allowTransient` in token flows

OZ ERC-7984-style transfers temporarily expose ciphertext handles to msg.sender or hook targets — mirror that pattern when extending; see **`ConfidentialUSDC.sol`** in `marc/contracts` in this repo for nested payment flows.

## ERC-20 wrapping (ERC-7984 ↔ public ERC-20)

Confidential tokens often pair with **wrapper / depository** flows so users move between **public ERC-20** (DEX liquidity, bridges) and **private ERC-7984** balances.

- **Direction:** wrap **public ERC-20 → confidential balance** (deposit/mint confidential representation); unwrap **confidential → ERC-20** (withdraw/redeem). Exact extension names (e.g. wrapper vaults, omnibus patterns) change between OZ releases.
- **Where to look:** **`@openzeppelin/confidential-contracts`** package docs and extensions for **ERC7984**—search for **wrapper**, **depository**, **ERC20** pairing in the version pinned beside **`@fhevm/solidity`**.
- **Handles:** wrapping/unwrapping still routes through **`FHE.fromExternal`**, **`allowTransient`**, and issuer hooks—never expose plaintext amounts on-chain.

Implementations live under OZ confidential extensions — read upstream docs when wiring wrap/unwrap.

## Agent guidance

- Prefer **importing OZ ERC7984** over rewriting cryptography.
- Always pair **`FHE.fromExternal`** on incoming transfer amounts with proofs from client.
- Never log decrypted balances on-chain.
