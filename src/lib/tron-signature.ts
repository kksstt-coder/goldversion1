// Server-side proof that a TRON wallet's owner signed a message (TronWeb signMessageV2).
import { secp256k1 } from "@noble/curves/secp256k1";
import { sha256 } from "@noble/hashes/sha2";
import { keccak_256 } from "@noble/hashes/sha3";
import { concatBytes, hexToBytes, utf8ToBytes } from "@noble/hashes/utils";

const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function base58(bytes: Uint8Array): string {
  let value = 0n;
  for (const byte of bytes) value = value * 256n + BigInt(byte);
  let text = "";
  while (value > 0n) {
    text = ALPHABET.charAt(Number(value % 58n)) + text;
    value /= 58n;
  }
  return text;
}

const withChecksum = (payload: Uint8Array) =>
  base58(concatBytes(payload, sha256(sha256(payload)).slice(0, 4)));

/** False when a typed TRON address has a wrong character, which its checksum reveals. */
export function isTronChecksumValid(address: string): boolean {
  let value = 0n;
  for (const char of address) {
    const digit = ALPHABET.indexOf(char);
    if (digit < 0) return false;
    value = value * 58n + BigInt(digit);
  }
  const hex = value.toString(16);
  if (hex.length !== 50 || !hex.startsWith("41")) return false;
  return withChecksum(hexToBytes(hex).slice(0, 21)) === address;
}

/** The address of a public key (65 bytes, uncompressed). */
export function tronAddressOf(publicKey: Uint8Array): string {
  return withChecksum(
    concatBytes(Uint8Array.of(0x41), keccak_256(publicKey.slice(1)).slice(-20)),
  );
}

export function hashTronMessage(message: string): Uint8Array {
  const body = utf8ToBytes(message);
  return keccak_256(
    concatBytes(utf8ToBytes(`\x19TRON Signed Message:\n${body.length}`), body),
  );
}

export function isSignedByTronWallet(
  message: string,
  signature: string,
  walletAddress: string,
): boolean {
  try {
    const bytes = hexToBytes(signature.replace(/^0x/, ""));
    const last = bytes[64];
    if (bytes.length !== 65 || last === undefined) return false;
    const publicKey = secp256k1.Signature.fromCompact(bytes.slice(0, 64))
      .addRecoveryBit(last >= 27 ? last - 27 : last)
      .recoverPublicKey(hashTronMessage(message))
      .toRawBytes(false);
    return tronAddressOf(publicKey) === walletAddress;
  } catch {
    return false;
  }
}
