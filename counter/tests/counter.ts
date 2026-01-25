import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Counter } from "../target/types/counter";
import { PublicKey } from "@solana/web3.js"
import { assert } from "chai";

describe("counter", () => {
    const provider = anchor.AnchorProvider.env()
    anchor.setProvider(provider);

    const program = anchor.workspace.counter as Program<Counter>;
    const [counterPDA] = PublicKey.findProgramAddressSync([Buffer.from("counter")], program.programId)

    it("Should initialize counter with counter 0", async () => {
        await program
            .methods
            .initialize()
            .accounts({ user: provider.wallet.publicKey })
            .rpc();

        const counterAccount = await program.account.counter.fetch(counterPDA)
        assert.equal(counterAccount.count.toNumber(), 0)
        console.log("counter is initialized with count = ", counterAccount.count.toNumber())
    });

    it("Should increment counter", async () => {
        await program.methods.increment().rpc()
        let counterAcc = await program.account.counter.fetch(counterPDA)
        assert.equal(counterAcc.count.toNumber(), 1)

        await program.methods.increment().rpc()
        counterAcc = await program.account.counter.fetch(counterPDA)
        assert.equal(counterAcc.count.toNumber(), 2)
    })

    it("Should decrement counter", async () => {
        await program.methods.decrement().rpc()
        let counterAcc = await program.account.counter.fetch(counterPDA)
        assert.equal(counterAcc.count.toNumber(), 1)

        await program.methods.decrement().rpc()
        counterAcc = await program.account.counter.fetch(counterPDA)
        assert.equal(counterAcc.count.toNumber(), 0)

        await program.methods.decrement().rpc()
        counterAcc = await program.account.counter.fetch(counterPDA)
        assert.equal(counterAcc.count.toNumber(), 0)
    })
});
