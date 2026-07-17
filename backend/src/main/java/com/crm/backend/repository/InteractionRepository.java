package com.crm.backend.repository;

import com.crm.backend.model.Interaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InteractionRepository extends JpaRepository<Interaction, Long> {
    List<Interaction> findByCustomerIdOrderByDateDesc(Long customerId);
    List<Interaction> findByCustomerOwnerUsernameOrderByDateDesc(String username);
}
