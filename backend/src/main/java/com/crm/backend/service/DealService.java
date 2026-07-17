package com.crm.backend.service;

import com.crm.backend.model.*;
import com.crm.backend.repository.DealRepository;
import com.crm.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DealService {

    @Autowired
    private DealRepository dealRepository;

    @Autowired
    private CustomerService customerService;

    @Autowired
    private UserRepository userRepository;

    public List<Deal> getDealsForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        if (user.getRole() == Role.ROLE_ADMIN) {
            return dealRepository.findAll();
        } else {
            return dealRepository.findByCustomerOwnerUsername(username);
        }
    }

    public Deal getDealById(Long id, String username) {
        Deal deal = dealRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Deal not found with id: " + id));

        // Validate access through customer ownership
        customerService.getCustomerById(deal.getCustomer().getId(), username);
        return deal;
    }

    @Transactional
    public Deal createDeal(Long customerId, Deal deal, String username) {
        Customer customer = customerService.getCustomerById(customerId, username);
        deal.setCustomer(customer);
        if (deal.getStage() == null) {
            deal.setStage(DealStage.PROSPECTING);
        }
        return dealRepository.save(deal);
    }

    @Transactional
    public Deal updateDeal(Long id, Deal dealDetails, String username) {
        Deal deal = getDealById(id, username);

        deal.setTitle(dealDetails.getTitle());
        deal.setValue(dealDetails.getValue());
        deal.setStage(dealDetails.getStage());
        deal.setExpectedCloseDate(dealDetails.getExpectedCloseDate());

        if (dealDetails.getCustomer() != null && dealDetails.getCustomer().getId() != null) {
            Customer customer = customerService.getCustomerById(dealDetails.getCustomer().getId(), username);
            deal.setCustomer(customer);
        }

        return dealRepository.save(deal);
    }

    @Transactional
    public Deal updateDealStage(Long id, DealStage stage, String username) {
        Deal deal = getDealById(id, username);
        deal.setStage(stage);
        return dealRepository.save(deal);
    }

    @Transactional
    public void deleteDeal(Long id, String username) {
        Deal deal = getDealById(id, username);
        dealRepository.delete(deal);
    }
}
