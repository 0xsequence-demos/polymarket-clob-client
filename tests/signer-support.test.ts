import "mocha";
import { expect } from "chai";
import { Wallet } from "@ethersproject/wallet";
import { Signer } from "@ethersproject/abstract-signer";
import { SignatureType } from "@polymarket/order-utils";
import { createL1Headers } from "../src/headers/index.ts";
import { createOrder } from "../src/order-builder/helpers.ts";
import { Chain, Side } from "../src/types.ts";
import type { UserOrder } from "../src/types.ts";

class DelegatingSigner extends Signer {
    constructor(private readonly inner: Wallet) {
        super();
    }

    connect(provider: any): Signer {
        return new DelegatingSigner(this.inner.connect(provider));
    }

    getAddress(): Promise<string> {
        return this.inner.getAddress();
    }

    signMessage(message: any): Promise<string> {
        return this.inner.signMessage(message);
    }

    signTransaction(transaction: any): Promise<string> {
        return this.inner.signTransaction(transaction);
    }

    sendTransaction(transaction: any): Promise<any> {
        return this.inner.sendTransaction(transaction);
    }

    // eslint-disable-next-line no-underscore-dangle
    _signTypedData(domain: any, types: any, value: any): Promise<string> {
        // eslint-disable-next-line no-underscore-dangle
        return this.inner._signTypedData(domain, types, value);
    }
}

describe("signer compatibility", () => {
    it("supports generic Signer for L1 headers", async () => {
        const wallet = Wallet.createRandom();
        const signer = new DelegatingSigner(wallet);

        const headers = await createL1Headers(signer, Chain.AMOY, 0, 1700000000);

        expect(headers.POLY_ADDRESS).equal(await wallet.getAddress());
        expect(headers.POLY_SIGNATURE).to.match(/^0x[0-9a-fA-F]+$/);
        expect(headers.POLY_TIMESTAMP).equal("1700000000");
        expect(headers.POLY_NONCE).equal("0");
    });

    it("supports generic Signer for order building", async () => {
        const wallet = Wallet.createRandom();
        const signer = new DelegatingSigner(wallet);
        const maker = await wallet.getAddress();

        const order: UserOrder = {
            tokenID: "123",
            price: 0.5,
            size: 10,
            side: Side.BUY,
        };

        const signedOrder = await createOrder(
            signer,
            Chain.AMOY,
            SignatureType.EOA,
            maker,
            order,
            { tickSize: "0.001", negRisk: false },
        );

        expect(signedOrder.maker).equal(maker);
        expect(signedOrder.signer).equal(maker);
        expect(signedOrder.signatureType).equal(SignatureType.EOA);
        expect(signedOrder.signature).to.match(/^0x[0-9a-fA-F]+$/);
    });
});
