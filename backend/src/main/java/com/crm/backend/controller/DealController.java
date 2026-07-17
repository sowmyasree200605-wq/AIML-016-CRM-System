package com.crm.backend.controller;

import com.crm.backend.model.Deal;
import com.crm.backend.model.DealStage;
import com.crm.backend.service.DealService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/deals")
public class DealController {

    @Autowired
    private DealService dealService;

    @GetMapping
    public ResponseEntity<List<Deal>> getAllDeals(Principal principal) {
        return ResponseEntity.ok(dealService.getDealsForUser(principal.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Deal> getDealById(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(dealService.getDealById(id, principal.getName()));
    }

    @PostMapping("/customer/{customerId}")
    public ResponseEntity<Deal> createDeal(@PathVariable Long customerId, @Valid @RequestBody Deal deal, Principal principal) {
        return ResponseEntity.ok(dealService.createDeal(customerId, deal, principal.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Deal> updateDeal(@PathVariable Long id, @Valid @RequestBody Deal dealDetails, Principal principal) {
        return ResponseEntity.ok(dealService.updateDeal(id, dealDetails, principal.getName()));
    }

    @PatchMapping("/{id}/stage")
    public ResponseEntity<Deal> updateDealStage(@PathVariable Long id, @RequestParam DealStage stage, Principal principal) {
        return ResponseEntity.ok(dealService.updateDealStage(id, stage, principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDeal(@PathVariable Long id, Principal principal) {
        dealService.deleteDeal(id, principal.getName());
        return ResponseEntity.ok().build();
    }
}
