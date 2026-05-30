package com.depositcorex.Main.Service;

import com.depositcorex.Main.Client.AccountDTO;
import com.depositcorex.Main.Client.CasaAccountClient;
import com.depositcorex.Main.Entities.HoldOrLien;
import com.depositcorex.Main.Entities.StandingInstruction;
import com.depositcorex.Main.Exception.InvalidTransactionException;
import com.depositcorex.Main.Exception.ResourceNotFoundException;
import com.depositcorex.Main.Repository.HoldRepository;
import com.depositcorex.Main.Repository.StandingInstructionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class ServicingService {

    private final HoldRepository holdRepo;
    private final StandingInstructionRepository siRepo;
    private final CasaAccountClient casaAccountClient;

    public ServicingService(HoldRepository holdRepo,
                            StandingInstructionRepository siRepo,
                            CasaAccountClient casaAccountClient) {
        this.holdRepo = holdRepo;
        this.siRepo = siRepo;
        this.casaAccountClient = casaAccountClient;
    }

    @Transactional
    public HoldOrLien placeHold(Long accountId, BigDecimal amount, String reason, String type) {
        AccountDTO account = casaAccountClient.getAccountById(accountId);
        if (account == null) {
            throw new ResourceNotFoundException("Account ID " + accountId + " not found");
        }

        HoldOrLien hold = new HoldOrLien();
        hold.setAccountId(accountId);
        hold.setAmount(amount);
        hold.setHoldType(type);
        hold.setReason(reason);
        hold.setStatus("ACTIVE");
        hold.setPlacedDate(LocalDateTime.now());
        return holdRepo.save(hold);
    }

    @Transactional
    public void releaseHold(Long holdId) {
        HoldOrLien hold = holdRepo.findById(holdId)
                .orElseThrow(() -> new ResourceNotFoundException("Hold record ID " + holdId + " not found"));
        hold.setStatus("RELEASED");
        holdRepo.save(hold);
    }

    public BigDecimal getAvailableBalance(Long accountId) {
        AccountDTO account = casaAccountClient.getAccountById(accountId);
        if (account == null) {
            throw new ResourceNotFoundException("Account not found: " + accountId);
        }

        BigDecimal totalHolds = holdRepo.sumActiveHolds(accountId);
        if (totalHolds == null) totalHolds = BigDecimal.ZERO;

        BigDecimal balance = account.getCurrentBalance() != null ? account.getCurrentBalance() : BigDecimal.ZERO;
        return balance.subtract(totalHolds);
    }

    @Transactional
    public StandingInstruction createStandingInstruction(Long fromAccId, Long toAccId,
                                                         BigDecimal amount, String frequency) {
        casaAccountClient.getAccountById(fromAccId);
        casaAccountClient.getAccountById(toAccId);

        StandingInstruction si = new StandingInstruction();
        si.setFromAccountId(fromAccId);
        si.setToAccountId(toAccId);
        si.setAmount(amount);
        si.setFrequency(frequency);
        si.setNextRunDate(LocalDate.now());
        si.setStatus("ACTIVE");
        return siRepo.save(si);
    }

    public void validateFundAvailability(Long accountId, BigDecimal debitAmount) {
        BigDecimal available = getAvailableBalance(accountId);
        if (debitAmount.compareTo(available) > 0) {
            throw new InvalidTransactionException("Insufficient available funds. Required: " + debitAmount +
                    ", Available: " + available);
        }
    }

    public void validateAccountStatusForSI(Long accountId) {
        AccountDTO account = casaAccountClient.getAccountById(accountId);
        String status = account.getStatus();
        if ("CLOSED".equalsIgnoreCase(status) || "DORMANT".equalsIgnoreCase(status)) {
            throw new InvalidTransactionException("SI Execution Failed: Account " +
                    account.getAccountNumber() + " is " + status);
        }
        if (!"ACTIVE".equalsIgnoreCase(status)) {
            throw new InvalidTransactionException("SI Execution Failed: Account must be ACTIVE.");
        }
    }
}
