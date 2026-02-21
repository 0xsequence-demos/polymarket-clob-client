import { SignatureType } from "@polymarket/order-utils";

/**
 * Best-effort detection for signature types that should be validated via EIP-1271
 * (contract wallets) instead of ECDSA address recovery.
 *
 * Polymarket's `SignatureType.POLY_GNOSIS_SAFE` is EIP-1271-based and works for
 * other EIP-1271 smart wallets (e.g. Sequence) as well.
 */
export const isEip1271SignatureType = (signatureType: SignatureType): boolean => {
    if (signatureType === SignatureType.POLY_GNOSIS_SAFE) return true;

    // Forward-compat: handle potential future enum members without hard-typing them.
    const signatureTypeEnum = SignatureType as unknown as Record<string, unknown>;
    for (const key of ["EIP1271", "EIP_1271", "EIP1271_WALLET"]) {
        const value = signatureTypeEnum[key];
        if (
            (typeof value === "number" || typeof value === "string") &&
            signatureType === (value as any)
        ) {
            return true;
        }
    }

    return false;
};

