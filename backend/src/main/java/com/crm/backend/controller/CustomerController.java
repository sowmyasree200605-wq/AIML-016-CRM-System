package com.crm.backend.controller;

import com.crm.backend.model.Customer;
import com.crm.backend.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    @Autowired
    private CustomerService customerService;

    @GetMapping
    public ResponseEntity<List<Customer>> getAllCustomers(Principal principal) {
        return ResponseEntity.ok(customerService.getCustomersForUser(principal.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Customer> getCustomerById(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(customerService.getCustomerById(id, principal.getName()));
    }

    @PostMapping
    public ResponseEntity<Customer> createCustomer(@Valid @RequestBody Customer customer, Principal principal) {
        return ResponseEntity.ok(customerService.createCustomer(customer, principal.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Customer> updateCustomer(@PathVariable Long id, @Valid @RequestBody Customer customerDetails, Principal principal) {
        return ResponseEntity.ok(customerService.updateCustomer(id, customerDetails, principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCustomer(@PathVariable Long id, Principal principal) {
        customerService.deleteCustomer(id, principal.getName());
        return ResponseEntity.ok().build();
    }
}
