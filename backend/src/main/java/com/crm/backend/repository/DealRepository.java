package com.crm.backend.repository;

import com.crm.backend.model.Deal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DealRepository extends JpaRepository<Deal, Long> {
    List<Deal> findByCustomerOwnerUsername(String username);
    List<Deal> findByCustomerId(Long customerId);
}
