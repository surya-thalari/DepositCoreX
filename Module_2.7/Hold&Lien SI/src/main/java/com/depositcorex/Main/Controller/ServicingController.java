package com.depositcorex.Main.Controller;

import com.depositcorex.Main.Dto.BalanceResponse;
import com.depositcorex.Main.Dto.HoldRequest;
import com.depositcorex.Main.Dto.SIRequest;
import com.depositcorex.Main.Entities.HoldOrLien;
import com.depositcorex.Main.Entities.StandingInstruction;
import com.depositcorex.Main.Service.ServicingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
public class ServicingController {

    private final ServicingService servicingService;

    public ServicingController(ServicingService servicingService) {
        this.servicingService = servicingService;
    }

    @PostMapping("/api/v1/holds/place")
    @PreAuthorize("hasAnyRole('BRANCH_OFFICER', 'OPERATIONS_OFFICER', 'CORE_ADMIN')")
    public ResponseEntity<HoldOrLien> placeHold(@RequestBody HoldRequest request) {
        HoldOrLien hold = servicingService.placeHold(
            request.getAccountId(),
            request.getAmount(),
            request.getReason(),
            request.getType()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(hold);
    }

    @PostMapping("/api/v1/holds/release/{holdId}")
    @PreAuthorize("hasAnyRole('BRANCH_OFFICER', 'OPERATIONS_OFFICER', 'CORE_ADMIN')")
    public ResponseEntity<String> releaseHold(@PathVariable Long holdId) {
        servicingService.releaseHold(holdId);
        return ResponseEntity.ok("Hold released successfully");
    }

    @GetMapping("/api/v1/holds/balance/{accountId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'BRANCH_OFFICER', 'OPERATIONS_OFFICER', 'FINANCE_ANALYST', 'CORE_ADMIN')")
    public ResponseEntity<BalanceResponse> getAvailableBalance(@PathVariable Long accountId) {
        BigDecimal available = servicingService.getAvailableBalance(accountId);
        return ResponseEntity.ok(new BalanceResponse(accountId, available));
    }

    @PostMapping("/api/v1/standing-instructions")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'BRANCH_OFFICER', 'OPERATIONS_OFFICER', 'CORE_ADMIN')")
    public ResponseEntity<StandingInstruction> createSI(@RequestBody SIRequest request) {
        StandingInstruction si = servicingService.createStandingInstruction(
            request.getFromAccId(),
            request.getToAccId(),
            request.getAmount(),
            request.getFrequency()
        );
        return ResponseEntity.ok(si);
    }
}
