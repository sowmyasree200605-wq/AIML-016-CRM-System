package com.crm.backend.service;

import com.crm.backend.model.Customer;
import com.crm.backend.model.Interaction;
import com.crm.backend.model.User;
import com.crm.backend.repository.CustomerRepository;
import com.crm.backend.repository.InteractionRepository;
import com.crm.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InteractionService {

    @Autowired
    private InteractionRepository interactionRepository;

    @Autowired
    private CustomerService customerService;

    @Autowired
    private UserRepository userRepository;

    public List<Interaction> getInteractionsForCustomer(Long customerId, String username) {
        // Validate customer access
        customerService.getCustomerById(customerId, username);
        return interactionRepository.findByCustomerIdOrderByDateDesc(customerId);
    }

    @Transactional
    public Interaction logInteraction(Long customerId, Interaction interaction, String username) {
        Customer customer = customerService.getCustomerById(customerId, username);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        interaction.setCustomer(customer);
        interaction.setUser(user);
        return interactionRepository.save(interaction);
    }
}
