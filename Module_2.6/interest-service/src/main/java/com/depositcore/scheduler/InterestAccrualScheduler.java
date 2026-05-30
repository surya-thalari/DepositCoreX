package com.depositcore.scheduler;

import com.depositcore.dto.InterestRequestDTO;
import com.depositcore.entity.InterestAccrual;
import com.depositcore.entity.PostingType;
import com.depositcore.repository.InterestAccrualRepository;
import com.depositcore.service.InterestService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

/**
 * Daily interest accrual scheduler.
 * Runs at midnight and accrues 1-day interest for all accounts
 * that have had prior accruals (i.e., are enrolled for interest).
 *
 * L14 — In Phase 2, add BatchJobLog entity to track runs.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class InterestAccrualScheduler {

    private final InterestAccrualRepository accrualRepo;
    private final InterestService interestService;

    @Scheduled(cron = "0 0 0 * * *")
    public void runDailyAccrual() {
        LocalDate today     = LocalDate.now();
        LocalDate yesterday = today.minusDays(1);

        log.info("[InterestScheduler] Daily accrual starting for period {} → {}", yesterday, today);

        List<Long> accountIds = accrualRepo.findDistinctAccountIds();
        int success = 0, skipped = 0, failed = 0;

        for (Long accountId : accountIds) {
            try {
                // L13 — overlap check in service will skip if already accrued for this period
                InterestAccrual latest = accrualRepo.findTopByAccountIdOrderByPeriodEndDesc(accountId);
                if (latest != null && !latest.getPeriodEnd().isBefore(today)) {
                    skipped++;
                    continue;
                }

                InterestRequestDTO req = new InterestRequestDTO();
                req.setAccountId(accountId);
                req.setPeriodStart(yesterday);
                req.setPeriodEnd(today);
                // Rate derived from balance slab in service; productId lookup is Phase 2
                interestService.createAccrual(req);
                success++;
            } catch (Exception e) {
                log.error("[InterestScheduler] Failed for account {}: {}", accountId, e.getMessage());
                failed++;
            }
        }

        log.info("[InterestScheduler] Done — Success: {}, Skipped: {}, Failed: {}", success, skipped, failed);
    }
}
