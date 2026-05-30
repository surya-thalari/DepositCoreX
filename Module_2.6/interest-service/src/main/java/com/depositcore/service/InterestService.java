package com.depositcore.service;

import com.depositcore.client.AccountDTO;
import com.depositcore.client.CasaAccountClient;
import com.depositcore.dto.InterestRequestDTO;
import com.depositcore.dto.InterestResponseDTO;
import com.depositcore.entity.InterestAccrual;
import com.depositcore.entity.InterestPosting;
import com.depositcore.entity.PostingType;
import com.depositcore.exception.ResourceNotFoundException;
import com.depositcore.repository.InterestAccrualRepository;
import com.depositcore.repository.InterestPostingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class InterestService {

    private final InterestAccrualRepository accrualRepo;
    private final InterestPostingRepository postingRepo;
    private final CasaAccountClient casaAccountClient;

    public InterestService(InterestAccrualRepository accrualRepo,
                           InterestPostingRepository postingRepo,
                           CasaAccountClient casaAccountClient) {
        this.accrualRepo = accrualRepo;
        this.postingRepo = postingRepo;
        this.casaAccountClient = casaAccountClient;
    }

    /**
     * Simple interest: P × R × D / 36500
     * Compound interest: P × (1 + R/36500)^D − P  (daily compounding)
     * T2 — uses DECIMAL(19,4) via BigDecimal throughout
     */
    private BigDecimal calculateInterest(BigDecimal principal, BigDecimal annualRatePct,
                                         long days, String method) {
        if ("COMPOUNDED".equalsIgnoreCase(method)) {
            // Daily compounding approximation
            double r   = annualRatePct.doubleValue() / 36500.0;
            double compound = principal.doubleValue() * (Math.pow(1 + r, days) - 1);
            return BigDecimal.valueOf(compound).setScale(4, RoundingMode.HALF_UP);
        }
        // Default: SIMPLE
        return principal
                .multiply(annualRatePct)
                .multiply(BigDecimal.valueOf(days))
                .divide(new BigDecimal("36500"), 4, RoundingMode.HALF_UP);
    }

    /**
     * Derive rate from balance slabs when no explicit rate is provided.
     * L3 — rate is stored in the accrual so it can always be re-verified.
     */
    private BigDecimal deriveRate(BigDecimal principal, BigDecimal explicitRate) {
        if (explicitRate != null && explicitRate.compareTo(BigDecimal.ZERO) > 0) {
            return explicitRate;
        }
        // Default slab — replace with product config lookup (L15) in Phase 2
        if (principal.compareTo(new BigDecimal("10000")) <= 0) return new BigDecimal("3.0000");
        if (principal.compareTo(new BigDecimal("50000")) <= 0) return new BigDecimal("4.0000");
        return new BigDecimal("5.0000");
    }

    @Transactional
    public InterestResponseDTO createAccrual(InterestRequestDTO request) {
        if (!request.getPeriodEnd().isAfter(request.getPeriodStart())) {
            throw new IllegalStateException("periodEnd must be after periodStart");
        }

        // Fetch the real account from CASA — principal is never caller-supplied
        AccountDTO account = casaAccountClient.getAccountById(request.getAccountId());
        if (!"ACTIVE".equalsIgnoreCase(account.getStatus())) {
            throw new IllegalStateException(
                    "Cannot accrue interest on non-active account: " + request.getAccountId());
        }

        BigDecimal principal = account.getCurrentBalance();
        if (principal == null || principal.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalStateException(
                    "Account has zero or no balance — nothing to accrue: " + request.getAccountId());
        }

        // L13 — Duplicate prevention via unique constraint + explicit check for clearer error
        boolean overlaps = accrualRepo.existsByAccountIdAndPeriodStartLessThanAndPeriodEndGreaterThan(
                request.getAccountId(), request.getPeriodEnd(), request.getPeriodStart());
        if (overlaps) {
            throw new IllegalStateException(
                    "An accrual already exists for account " + request.getAccountId()
                    + " overlapping period " + request.getPeriodStart() + " – " + request.getPeriodEnd());
        }

        long days             = ChronoUnit.DAYS.between(request.getPeriodStart(), request.getPeriodEnd());
        String method         = request.getInterestMethod() != null ? request.getInterestMethod() : "SIMPLE";
        BigDecimal rate       = deriveRate(principal, request.getAnnualRatePct());
        BigDecimal interest   = calculateInterest(principal, rate, days, method);

        // T3 — currency from account; T2 — precision 19,4
        String currency = account.getCurrency() != null ? account.getCurrency() : "INR";

        InterestAccrual accrual = InterestAccrual.builder()
                .accountId(request.getAccountId())
                .productId(request.getProductId())        // L15
                .periodStart(request.getPeriodStart())
                .periodEnd(request.getPeriodEnd())
                .principal(principal)                     // L3 — stored for auditability
                .rateApplied(rate)                        // L3 — stored for auditability
                .interestMethod(method)                   // L3 — stored for auditability
                .interestAmount(interest)
                .currency(currency)                       // T3
                .status("PENDING")                        // L8 — proper status
                .calculatedDate(LocalDateTime.now())
                .build();

        accrualRepo.save(accrual);

        return InterestResponseDTO.builder()
                .accountId(request.getAccountId())
                .interestAmount(interest)
                .message("Interest accrued: " + interest + " " + currency
                        + " @ " + rate + "% (" + method + ") for "
                        + days + " days [" + request.getPeriodStart()
                        + " → " + request.getPeriodEnd() + "]")
                .build();
    }

    @Transactional
    public InterestResponseDTO postInterest(Long accountId, PostingType postingType) {
        // L8 — query by status=PENDING instead of posted=false
        List<InterestAccrual> pending = accrualRepo.findByAccountIdAndStatus(accountId, "PENDING");

        if (pending.isEmpty()) {
            throw new ResourceNotFoundException(
                    "No pending accruals found for account: " + accountId);
        }

        BigDecimal totalInterest = BigDecimal.ZERO;
        LocalDateTime now        = LocalDateTime.now();
        String currency          = pending.get(0).getCurrency();

        for (InterestAccrual accrual : pending) {
            InterestPosting posting = InterestPosting.builder()
                    .accountId(accountId)
                    .accrualId(accrual.getAccrualId())    // L1/T1 — FK linkage
                    .amount(accrual.getInterestAmount())
                    .currency(accrual.getCurrency())      // T3
                    .postingDate(now)
                    .postingType(postingType)
                    .build();

            postingRepo.save(posting);

            // L8 — update status to POSTED with timestamp
            accrual.setStatus("POSTED");
            accrual.setPostedDate(now);
            accrualRepo.save(accrual);

            totalInterest = totalInterest.add(accrual.getInterestAmount());
        }

        // Credit total interest to CASA account balance
        AccountDTO account    = casaAccountClient.getAccountById(accountId);
        BigDecimal newBalance = account.getCurrentBalance().add(totalInterest);
        casaAccountClient.updateBalance(accountId, newBalance);

        return InterestResponseDTO.builder()
                .accountId(accountId)
                .interestAmount(totalInterest)
                .postedCount(pending.size())
                .message(pending.size() + " accrual(s) posted; "
                        + totalInterest + " " + currency + " credited to account " + accountId)
                .build();
    }
}
