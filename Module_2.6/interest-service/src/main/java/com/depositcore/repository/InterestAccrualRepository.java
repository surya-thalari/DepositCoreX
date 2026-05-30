package com.depositcore.repository;

import com.depositcore.entity.InterestAccrual;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface InterestAccrualRepository extends JpaRepository<InterestAccrual, Long> {

    // L8 — query by status instead of boolean flag
    List<InterestAccrual> findByAccountIdAndStatus(Long accountId, String status);

    // Kept for scheduler use
    InterestAccrual findTopByAccountIdOrderByPeriodEndDesc(Long accountId);

    // L13 — overlap check used before insert (unique constraint is DB-level safety net)
    boolean existsByAccountIdAndPeriodStartLessThanAndPeriodEndGreaterThan(
            Long accountId, LocalDate periodEnd, LocalDate periodStart);

    // Used by scheduler to get all distinct accounts with pending accruals
    @Query("SELECT DISTINCT a.accountId FROM InterestAccrual a WHERE a.status = 'PENDING'")
    List<Long> findAccountIdsWithPendingAccruals();

    // Used by scheduler — all accounts that have had accruals
    @Query("SELECT DISTINCT a.accountId FROM InterestAccrual a")
    List<Long> findDistinctAccountIds();

    // Backward compatibility — kept for scheduler
    default List<InterestAccrual> findByAccountIdAndPostedFalse(Long accountId) {
        return findByAccountIdAndStatus(accountId, "PENDING");
    }
}
