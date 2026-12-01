
/** @typedef {`0x${string}`} Hex 0x-prefixed hexadecimal string. */

/**
 * @typedef {object} Withdrawal
 * @property {Hex} address
 * @property {Hex} amount
 * @property {Hex} index
 * @property {Hex} validatorIndex
 */

/**
 * Consensus metadata used by Tempo T4.
 *
 * @typedef {object} ConsensusContext
 * @property {number} epoch Current consensus epoch.
 * @property {number} view Current consensus view.
 * @property {number} parentView Parent block's consensus view.
 * @property {Hex} proposer Proposer identifier.
 */

/**
 * An EVM block, **minus the `hash` field**.
 * @typedef {object} Block
 * 
 * @property {Hex} [totalDifficulty] Obsolete PoW field. Removed in 2024. Reference: https://github.com/ethereum/execution-apis/pull/570
 *
 * @property {Hex} difficulty Mining difficulty.
 * @property {Hex} extraData Arbitrary block metadata.
 * @property {Hex} gasLimit Block gas limit.
 * @property {Hex} gasUsed Total gas consumed by transactions.
 * @property {Hex} logsBloom Logs bloom filter.
 * @property {Hex} miner Block author (beneficiary) address.
 * @property {Hex} mixHash Proof-of-work mix hash.
 * @property {Hex} nonce Proof-of-work nonce.
 * @property {Hex} number Block height.
 * @property {Hex} parentHash Hash of the parent block.
 * @property {Hex} receiptsRoot Receipts trie root.
 * @property {Hex} sha3Uncles Hash of the ommers (uncles) list.
 * @property {Hex} size
 * @property {Hex} stateRoot State trie root.
 * @property {Hex} timestamp Block timestamp.
 * @property {Hex[]} transactions
 * @property {Hex} transactionsRoot Transactions trie root.
 * @property {Hex[]} uncles
 * 
 * @property {Hex} [baseFeePerGas] EIP-1559 base fee per gas. Introduced in London hard fork.
 * 
 * @property {Withdrawal[]} [withdrawals] Withdrawals array. Introduced in Shapella hard fork.
 * @property {Hex} [withdrawalsRoot] EIP-4895 withdrawals trie root. Introduced in Shapella hard fork.
 * 
 * @property {Hex} [blobGasUsed] EIP-4844 blob gas consumed. Introduced in Dencun hard fork.
 * @property {Hex} [excessBlobGas] EIP-4844 excess blob gas. Introduced in Dencun hard fork.
 * @property {Hex} [parentBeaconBlockRoot] EIP-4788 parent beacon block root. Introduced in Dencun hard fork.
 * 
 * @property {Hex} [requestsHash] EIP-7685 requests commitment. Introduced in Pectra hard fork.
 * 
 * @property {Hex} [milliTimestamp] BEP-520 milliseconds for timestamp. Introduced in Lorentz hard fork (**BNB only**).
 * 
 * @property {Hex} [blockExtraData] Extra block data. Introduced in Apricot Phase 1 (**Avalanche only**).
 * @property {Hex} [extDataHash] Extended data hash. Introduced in Apricot Phase 1 (**Avalanche only**).
 * 
 * @property {Hex} [blockGasCost] Block gas cost. Introduced in Avalanche Apricot Phase 4 (**Avalanche only**).
 * @property {Hex} [extDataGasUsed] Extended data gas used. Introduced in Apricot Phase 4 (**Avalanche only**).
 * 
 * @property {Hex} [l1BlockNumber] Associated L1 block number (**Arbitrum only**).
 * @property {Hex} [sendCount] Cumulative withdrawals (**Arbitrum only**).
 * @property {Hex} [sendRoot] Merkle root of withdrawals (**Arbitrum only**).
 * 
 * @property {Hex} [timestampNano] Block timestamp at nanosecond precision (**Sonic only**).
 * @property {Hex} [epoch] Consensus epoch (*not Ethereum Beacon Chain epoch*) in which the block was produced (**Sonic only**).
 * 
 * @property {Hex} [mainBlockGeneralGasLimit] Gas limit for general-purpose transactions (**Tempo only**).
 * @property {Hex} [sharedGasLimit] Capacity reserved for validator sub-blocks (**Tempo only**).
 * @property {Hex} [timestampMillisPart] Additional millisecond precision component of block timestamp (**Tempo only**).
 * @property {Hex} [timestampMillis] Block timestamp in milliseconds (**Tempo only**).
 * @property {ConsensusContext} [consensusContext] Consensus metadata for the block (**Tempo only**).
 */

/**
 * Result of block header encoding and hashing.
 *
 * @typedef {object} BlockHashResult
 * @property {unknown[]} header Block header represented as an RLP-compatible value.
 * @property {Hex} encoded RLP-encoded block header.
 * @property {Hex} hash Keccak-256 hash of the encoded block header.
 */

export { }
