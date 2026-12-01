import { RLP, keccak256 } from './vendor.min.js';
/** @import { Block, BlockHashResult } from './types.js'; */

/**
 * Returns a 4-byte big-endian representation of a given number.
 * @param {number|string} n A number or numeric string to encode.
 * Values outside the 32-bit unsigned integer range will be truncated.
 * @returns {Uint8Array} A 4-byte `Uint8Array` containing the big-endian
 * `uint32` representation of `n`.
 */
function arrBE(n) {
  const v = new DataView(new ArrayBuffer(4));
  v.setUint32(0, Number(n), false); // Forces big-endian regardless of platform
  return new Uint8Array(v.buffer);
}

/**
 * Calculates an EVM-compatible block header, its RLP encoding, and its
 * Keccak-256 block hash.
 *
 * The header layout is determined dynamically from the fields present in
 * {@link Block}. This allows the function to support Ethereum across
 * multiple hard forks as well as compatible EVM chains that extend the block
 * header format.
 *
 * @param {Block} block Block header fields.
 * @returns {BlockHashResult}
 */
function calculate(block) {
  // Header fields available at genesis
  let header = [
    block.parentHash,
    block.sha3Uncles,
    block.miner,
    block.stateRoot,
    block.transactionsRoot,
    block.receiptsRoot,
    block.logsBloom,
    BigInt(block.difficulty),
    BigInt(block.number),
    BigInt(block.gasLimit),
    BigInt(block.gasUsed),
    BigInt(block.timestamp),
    block.extraData,
    block.mixHash,
    block.nonce
  ];

  // Avalanche Apricot Phase 1 (no specification)
  // https://github.com/ava-labs/coreth/blob/master/README.md#block-format
  if (block?.extDataHash) {
    header.push(block.extDataHash);
  }

  // London hard fork
  // https://eips.ethereum.org/EIPS/eip-1559#block-hash-changing
  if (block?.baseFeePerGas) {
    header.push(BigInt(block.baseFeePerGas));
  }

  // Avalanche Apricot Phase 4 (no specification)
  // https://github.com/ava-labs/coreth/blob/f4aa91c7af01cc27b95dfc0086fd92a8174cf67c/core/types/block.go#L99
  if (block?.extDataGasUsed) {
    header.push(BigInt(block.extDataGasUsed));
    header.push(BigInt(block.blockGasCost));
  }

  // Paris hard fork
  // https://eips.ethereum.org/EIPS/eip-3675#block-structure
  // Hardcodes block.nonce to '0x0000000000000000'.
  // No code change required, just FYI.

  // Shapella hard fork
  // https://eips.ethereum.org/EIPS/eip-4895#new-field-in-the-execution-payload-header-withdrawals-root
  if (block?.withdrawalsRoot) {
    header.push(block.withdrawalsRoot);
  }

  // Dencun hard fork
  // https://eips.ethereum.org/EIPS/eip-4844#header-extension
  if (block?.blobGasUsed) {
    header.push(
      BigInt(block.blobGasUsed),
      BigInt(block.excessBlobGas)
    );
  }

  // Dencun hard fork
  // https://eips.ethereum.org/EIPS/eip-4788#block-structure-and-validity
  if (block?.parentBeaconBlockRoot) {
    header.push(block.parentBeaconBlockRoot);
  }

  // Pectra hard fork
  // https://eips.ethereum.org/EIPS/eip-7685#block-header
  if (block?.requestsHash) {
    header.push(block.requestsHash);
  }

  // Tempo
  // https://github.com/tempoxyz/tempo/blob/2c8e3e9977537c5c2367b29aa5a613cb1d47968d/crates/primitives/src/header.rs#L24-L27
  if (block?.timestampMillisPart) {
    header = [
      BigInt(block.mainBlockGeneralGasLimit),
      BigInt(block.sharedGasLimit),
      BigInt(block.timestampMillisPart),
      header
    ];
  }

  // Tempo T4
  // https://github.com/tempoxyz/tempo/blob/main/tips/tip-1031.md
  if (block?.consensusContext) {
    const { epoch, view, parentView, proposer } = block.consensusContext;
    header.push([epoch, view, parentView, proposer]);
  }

  const rlp = RLP.encode(header);
  const hash = keccak256(rlp);

  return {
    header,
    encoded: `0x${rlp.toHex()}`,
    hash: `0x${hash.toHex()}`
  };
}

// ZKsync Era ABI-encodes its block header parameters instead of RLP-encoding
// https://docs.zksync.io/zk-stack/concepts/blocks#l2-blockhash-calculation-and-storage
function calculateZkSync(block) {
  // Block number 13234791 was not documented in the upgrade spec but retrieved from manual testing
  // https://github.com/zkSync-Community-Hub/zksync-developers/discussions/87
  if (Number(block.number) < 13234791) { // "Legacy blockhash" is keccak256(abi.encodePacked(uint32(_blockNumber)))
    const header = [Number(block.number)];

    // abi.encodePacked(uint32(_blockNumber)) is the block number literal as a big-endian uint32
    const data = arrBE(block.number);
    const hash = keccak256(data);

    return {
      header,
      encoded: `0x${data.toHex()}`,
      hash: `0x${hash.toHex()}`
    };
  }

  // Non-legacy blockhash is keccak256(abi.encode(_blockNumber, _blockTimestamp, _prevL2BlockHash, _blockTxsRollingHash))
  // where "_blockTxsRollingHash" is defined as:
  // _blockTxsRollingHash = 0 for an empty block.
  // _blockTxsRollingHash = keccak(0, tx1_hash) for a block with one tx.
  // _blockTxsRollingHash = keccak(keccak(0, tx1_hash), tx2_hash) for a block with two txs, etc.
  // Note that abi.encode() is used to concat bytes, i.e. "0" is uint32(0).
  function blockTxsRollingHash(transactions) {
    if (transactions.length === 0) {
      return new Uint8Array(32);
    }
    let hash = keccak256(Uint8Array.from([...new Uint8Array(32), ...Uint8Array.fromHex(transactions[0].replace('0x', ''))]));
    for (let i = 1; i < transactions.length; i++) {
      hash = keccak256(Uint8Array.from([...hash, ...Uint8Array.fromHex(transactions[i].replace('0x', ''))]));
    }
    return hash;
  }

  const header = [
    Number(block.number),
    Number(block.timestamp),
    block.parentHash,
    block.transactions.length === 0 ? `0x${'0'.repeat(64)}` : block.transactions
  ];

  // Manually create ABI encoded value for (uint32, uint32, bytes32, bytes32)
  const data = new Uint8Array(32 * 4);                                      // The end value will look like this in hex (offset indices for clarity):
  data.set(arrBE(block.number), 32 - 4);                                    // 00: 00000000000000000000000000000000000000000000000000000000NNNNNNNN <-- block.number (big-endian)
  data.set(arrBE(block.timestamp), 32 * 2 - 4);                             // 32: 00000000000000000000000000000000000000000000000000000000NNNNNNNN <-- block.timestamp (big-endian)
  data.set(Uint8Array.fromHex(block.parentHash.replace('0x', '')), 32 * 2); // 64: HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH <-- block.parentHash
  data.set(blockTxsRollingHash(block.transactions), 32 * 3);                // 96: HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH <-- blockTxsRollingHash

  const hash = keccak256(data);

  return {
    header,
    encoded: `0x${data.toHex()}`,
    hash: `0x${hash.toHex()}`
  }
}

export { calculate, calculateZkSync };