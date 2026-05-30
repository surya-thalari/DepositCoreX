package com.depositcore.controller;

import com.depositcore.dto.InterestRequestDTO;
import com.depositcore.dto.InterestResponseDTO;
import com.depositcore.entity.PostingType;
import com.depositcore.service.InterestService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/interest")
public class InterestController {

    @Autowired
    private InterestService interestService;

    @PostMapping("/accrue")
    @PreAuthorize("hasAnyRole('OPERATIONS_OFFICER', 'FINANCE_ANALYST', 'CORE_ADMIN')")
    public InterestResponseDTO accrue(@Valid @RequestBody InterestRequestDTO request) {
        return interestService.createAccrual(request);
    }

    @PostMapping("/post")
    @PreAuthorize("hasAnyRole('OPERATIONS_OFFICER', 'FINANCE_ANALYST', 'CORE_ADMIN')")
    public InterestResponseDTO post(
            @RequestParam Long accountId,
            @RequestParam PostingType postingType) {
        return interestService.postInterest(accountId, postingType);
    }
}
