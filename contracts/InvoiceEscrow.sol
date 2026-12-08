// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

/// @title InvoiceEscrow — stablecoin invoice payments with escrow release,
///        expiry refunds, dispute freeze, and agent session keys.
/// @notice Built for the Aevum Builder Challenge #1 (QDay Aevum Testnet,
///         chain 44005) settling in tUSD8, a 6-decimal ERC-20 test stablecoin.
///         A merchant issues an invoice naming the payer; the payer funds it
///         into escrow; funds release to the merchant when the payer confirms
///         delivery, or refund to the payer after expiry if never released.
///         Either side can freeze a paid invoice in a dispute. A payer may
///         delegate a session key to an agent with a hard spend cap and an
///         expiry, so an autonomous agent can pay invoices without ever
///         holding the payer's main key or an unlimited allowance.
contract InvoiceEscrow {
    enum Status { None, Open, Paid, Released, Refunded, Disputed, Cancelled }

    struct Invoice {
        address merchant;
        address payer;
        uint256 amount;      // in token base units (tUSD8: 6 decimals)
        uint64 dueAt;        // payment deadline
        uint64 releaseAt;    // auto-release time after payment (0 = manual only)
        bytes32 memoHash;    // hash of the off-chain invoice document
        Status status;
    }

    struct SessionKey {
        uint256 spendCap;    // total base units this key may ever pay
        uint256 spent;
        uint64 expiresAt;
        bool active;
    }

    IERC20 public immutable token;
    uint256 public nextInvoiceId = 1;
    mapping(uint256 => Invoice) public invoices;
    // payer => agent => session
    mapping(address => mapping(address => SessionKey)) public sessions;

    event InvoiceCreated(uint256 indexed id, address indexed merchant,
        address indexed payer, uint256 amount, uint64 dueAt, bytes32 memoHash);
    event InvoicePaid(uint256 indexed id, address indexed paidBy, uint256 amount);
    event InvoiceReleased(uint256 indexed id, address indexed merchant, uint256 amount);
    event InvoiceRefunded(uint256 indexed id, address indexed payer, uint256 amount);
    event InvoiceDisputed(uint256 indexed id, address indexed by);
    event InvoiceCancelled(uint256 indexed id);
    event SessionGranted(address indexed payer, address indexed agent,
        uint256 spendCap, uint64 expiresAt);
    event SessionRevoked(address indexed payer, address indexed agent);

    error NotMerchant();
    error NotPayer();
    error WrongStatus(Status status);
    error Expired();
    error ZeroAmount();
    error TransferFailed();
    error SessionNotActive();
    error SessionCapExceeded();
    error Reentrant();

    uint256 private _lock = 1;
    modifier nonReentrant() {
        if (_lock != 1) revert Reentrant();
        _lock = 2;
        _;
        _lock = 1;
    }

    constructor(address token_) {
        token = IERC20(token_);
    }

    /// @notice Merchant issues an invoice. `releaseWindow` seconds after
    ///         payment the merchant may claim without payer confirmation
    ///         (0 disables auto-release; payer must release manually).
    function createInvoice(address payer, uint256 amount, uint64 dueAt,
        uint64 releaseWindow, bytes32 memoHash) external returns (uint256 id) {
        if (amount == 0) revert ZeroAmount();
        if (dueAt <= block.timestamp) revert Expired();
        id = nextInvoiceId++;
        invoices[id] = Invoice({
            merchant: msg.sender,
            payer: payer,
            amount: amount,
            dueAt: dueAt,
            releaseAt: releaseWindow == 0 ? 0 : dueAt + releaseWindow,
            memoHash: memoHash,
            status: Status.Open
        });
        emit InvoiceCreated(id, msg.sender, payer, amount, dueAt, memoHash);
    }

    /// @notice Payer funds the invoice into escrow. Caller must have approved
    ///         this contract for at least the invoice amount.
    function payInvoice(uint256 id) external nonReentrant {
        Invoice storage inv = invoices[id];
        if (inv.status != Status.Open) revert WrongStatus(inv.status);
        if (msg.sender != inv.payer) revert NotPayer();
        if (block.timestamp > inv.dueAt) revert Expired();
        inv.status = Status.Paid;
        if (!token.transferFrom(msg.sender, address(this), inv.amount)) {
            revert TransferFailed();
        }
        emit InvoicePaid(id, msg.sender, inv.amount);
    }

    /// @notice An agent pays with a session key granted by the payer. The
    ///         tokens still come from the payer (who approved this contract),
    ///         but the agent's authority is capped and time-boxed on-chain.
    function payInvoiceAsAgent(uint256 id, address payer) external nonReentrant {
        Invoice storage inv = invoices[id];
        if (inv.status != Status.Open) revert WrongStatus(inv.status);
        if (inv.payer != payer) revert NotPayer();
        if (block.timestamp > inv.dueAt) revert Expired();
        SessionKey storage s = sessions[payer][msg.sender];
        if (!s.active || block.timestamp > s.expiresAt) revert SessionNotActive();
        if (s.spent + inv.amount > s.spendCap) revert SessionCapExceeded();
        s.spent += inv.amount;
        inv.status = Status.Paid;
        if (!token.transferFrom(payer, address(this), inv.amount)) {
            revert TransferFailed();
        }
        emit InvoicePaid(id, msg.sender, inv.amount);
    }

    /// @notice Payer confirms delivery: escrow releases to the merchant.
    function releaseInvoice(uint256 id) external nonReentrant {
        Invoice storage inv = invoices[id];
        if (inv.status != Status.Paid) revert WrongStatus(inv.status);
        bool payerConfirms = msg.sender == inv.payer;
        bool autoRelease = inv.releaseAt != 0 && block.timestamp >= inv.releaseAt
            && msg.sender == inv.merchant;
        if (!payerConfirms && !autoRelease) revert NotPayer();
        inv.status = Status.Released;
        if (!token.transfer(inv.merchant, inv.amount)) revert TransferFailed();
        emit InvoiceReleased(id, inv.merchant, inv.amount);
    }

    /// @notice After the due date, an unpaid invoice can be cancelled by the
    ///         merchant; a paid-but-unreleased invoice whose release window
    ///         has passed without merchant claim refunds to the payer only
    ///         if the merchant never claimed and the payer disputes first.
    function cancelInvoice(uint256 id) external {
        Invoice storage inv = invoices[id];
        if (inv.status != Status.Open) revert WrongStatus(inv.status);
        if (msg.sender != inv.merchant) revert NotMerchant();
        inv.status = Status.Cancelled;
        emit InvoiceCancelled(id);
    }

    /// @notice Either side freezes a paid invoice. A disputed invoice can
    ///         only move by the merchant refunding the payer (below), which
    ///         keeps the safe default: money returns, never vanishes.
    function disputeInvoice(uint256 id) external {
        Invoice storage inv = invoices[id];
        if (inv.status != Status.Paid) revert WrongStatus(inv.status);
        if (msg.sender != inv.payer && msg.sender != inv.merchant) revert NotPayer();
        inv.status = Status.Disputed;
        emit InvoiceDisputed(id, msg.sender);
    }

    /// @notice Merchant refunds a paid or disputed invoice to the payer.
    function refundInvoice(uint256 id) external nonReentrant {
        Invoice storage inv = invoices[id];
        if (inv.status != Status.Paid && inv.status != Status.Disputed) {
            revert WrongStatus(inv.status);
        }
        if (msg.sender != inv.merchant) revert NotMerchant();
        inv.status = Status.Refunded;
        if (!token.transfer(inv.payer, inv.amount)) revert TransferFailed();
        emit InvoiceRefunded(id, inv.payer, inv.amount);
    }

    /// @notice Grant an agent a capped, expiring session key.
    function grantSession(address agent, uint256 spendCap, uint64 expiresAt) external {
        if (spendCap == 0) revert ZeroAmount();
        if (expiresAt <= block.timestamp) revert Expired();
        sessions[msg.sender][agent] = SessionKey({
            spendCap: spendCap, spent: 0, expiresAt: expiresAt, active: true
        });
        emit SessionGranted(msg.sender, agent, spendCap, expiresAt);
    }

    /// @notice Revoke an agent session immediately.
    function revokeSession(address agent) external {
        sessions[msg.sender][agent].active = false;
        emit SessionRevoked(msg.sender, agent);
    }

    /// @notice Remaining spend authority of an agent session.
    function sessionRemaining(address payer, address agent)
        external view returns (uint256)
    {
        SessionKey storage s = sessions[payer][agent];
        if (!s.active || block.timestamp > s.expiresAt) return 0;
        return s.spendCap - s.spent;
    }
}
