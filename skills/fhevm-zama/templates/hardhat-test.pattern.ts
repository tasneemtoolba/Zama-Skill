/**
 * Minimal Hardhat + @fhevm/hardhat-plugin test pattern (runs on mock network only).
 * Adjust contract name, types (add32 ↔ euint32), and FhevmType to match your contract.
 */
import { ethers, fhevm } from "hardhat";
import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";

describe("FHE pattern", function () {
  before(async function () {
    if (!fhevm.isMock) this.skip();
  });

  it("encrypt → call → userDecryptEuint", async function () {
    const [alice] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("FHECounter"); // your contract
    const c = await Factory.deploy();
    const addr = await c.getAddress();

    const enc1 = await fhevm.createEncryptedInput(addr, alice.address).add32(1).encrypt();
    await (await c.connect(alice).increment(enc1.handles[0], enc1.inputProof)).wait();

    const h = await c.getCount();
    const clear = await fhevm.userDecryptEuint(FhevmType.euint32, h, addr, alice);
    expect(clear).to.eq(1);
  });
});
