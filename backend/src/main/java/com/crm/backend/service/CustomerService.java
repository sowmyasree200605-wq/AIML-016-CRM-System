package com.crm.backend.service;

import com.crm.backend.model.Customer;
import com.crm.backend.model.CustomerStatus;
import com.crm.backend.model.Role;
import com.crm.backend.model.User;
import com.crm.backend.repository.CustomerRepository;
import com.crm.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private UserRepository userRepository;

    public List<Customer> getCustomersForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        if (user.getRole() == Role.ROLE_ADMIN) {
            return customerRepository.findAll();
        } else {
            return customerRepository.findByOwnerUsername(username);
        }
    }

    public Customer getCustomerById(Long id, String username) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        // Check permission: Admin can see all, User can only see owned
        if (user.getRole() != Role.ROLE_ADMIN && !customer.getOwner().getUsername().equals(username)) {
            throw new RuntimeException("Access denied to customer record");
        }

        return customer;
    }

    @Transactional
    public Customer createCustomer(Customer customer, String ownerUsername) {
        User owner = userRepository.findByUsername(ownerUsername)
                .orElseThrow(() -> new RuntimeException("Owner user not found: " + ownerUsername));

        customer.setOwner(owner);
        if (customer.getStatus() == null) {
            customer.setStatus(CustomerStatus.LEAD);
        }
        return customerRepository.save(customer);
    }

    @Transactional
    public Customer updateCustomer(Long id, Customer customerDetails, String username) {
        Customer customer = getCustomerById(id, username);

        customer.setFirstName(customerDetails.getFirstName());
        customer.setLastName(customerDetails.getLastName());
        customer.setEmail(customerDetails.getEmail());
        customer.setPhone(customerDetails.getPhone());
        customer.setCompany(customerDetails.getCompany());
        customer.setStatus(customerDetails.getStatus());

        // Admin can reassign owner
        if (customerDetails.getOwner() != null && customerDetails.getOwner().getId() != null) {
            User currentUser = userRepository.findByUsername(username).orElseThrow();
            if (currentUser.getRole() == Role.ROLE_ADMIN) {
                User newOwner = userRepository.findById(customerDetails.getOwner().getId())
                        .orElseThrow(() -> new RuntimeException("New owner not found"));
                customer.setOwner(newOwner);
            }
        }

        return customerRepository.save(customer);
    }

    @Transactional
    public void deleteCustomer(Long id, String username) {
        Customer customer = getCustomerById(id, username);
        customerRepository.delete(customer);
    }
}
