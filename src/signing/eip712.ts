import type { Signer } from "ethers";
import { MSG_TO_SIGN } from "./constants.ts";
import type { Chain } from "../types.ts";

interface TypedDataSigner extends Signer {
    _signTypedData(domain: any, types: any, value: any): Promise<string>;
}

/**
 * Builds the canonical Polymarket CLOB EIP712 signature
 * @param signer
 * @param ts
 * @returns string
 */
export const buildClobEip712Signature = async (
    signer: Signer,
    chainId: Chain,
    timestamp: number,
    nonce: number,
    addressOverride?: string,
): Promise<string> => {
    const address = addressOverride ?? (await signer.getAddress());
    const ts = `${timestamp}`;

    const domain = {
        name: "ClobAuthDomain",
        version: "1",
        chainId: chainId,
    };

    const types = {
        ClobAuth: [
            { name: "address", type: "address" },
            { name: "timestamp", type: "string" },
            { name: "nonce", type: "uint256" },
            { name: "message", type: "string" },
        ],
    };
    const value = {
        address,
        timestamp: ts,
        nonce,
        message: MSG_TO_SIGN,
    };
    // eslint-disable-next-line no-underscore-dangle
    const sig = await (signer as TypedDataSigner)._signTypedData(domain, types, value);
    return sig;
};
