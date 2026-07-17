package com.crm.backend.controller;

import com.crm.backend.model.Interaction;
import com.crm.backend.service.InteractionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/customers/{customerId}/interactions")
public class InteractionController {

    @Autowired
    private InteractionService interactionService;

    @GetMapping
    public ResponseEntity<List<Interaction>> getInteractions(@PathVariable Long customerId, Principal principal) {
        return ResponseEntity.ok(interactionService.getInteractionsForCustomer(customerId, principal.getName()));
    }

    @PostMapping
    public ResponseEntity<Interaction> logInteraction(@PathVariable Long customerId, @Valid @RequestBody Interaction interaction, Principal principal) {
        return ResponseEntity.ok(interactionService.logInteraction(customerId, interaction, principal.getName()));
    }
}
