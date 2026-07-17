package com.crm.backend.service;

import com.crm.backend.dto.DashboardStats;
import com.crm.backend.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private CustomerService customerService;

    @Autowired
    private DealService dealService;

    public DashboardStats getDashboardStats(String username) {
        List<Customer> customers = customerService.getCustomersForUser(username);
        List<Deal> deals = dealService.getDealsForUser(username);

        long totalCustomers = customers.stream()
                .filter(c -> c.getStatus() == CustomerStatus.CUSTOMER)
                .count();

        long totalLeads = customers.stream()
                .filter(c -> c.getStatus() == CustomerStatus.LEAD)
                .count();

        long totalDeals = deals.size();

        double totalPipelineValue = deals.stream()
                .mapToDouble(Deal::getValue)
                .sum();

        double closedWonValue = deals.stream()
                .filter(d -> d.getStage() == DealStage.CLOSED_WON)
                .mapToDouble(Deal::getValue)
                .sum();

        // Count by Stage
        Map<String, Long> dealsCountByStage = new java.util.HashMap<>();
        for (DealStage stage : DealStage.values()) {
            dealsCountByStage.put(stage.name(), 0L);
        }
        deals.forEach(d -> dealsCountByStage.merge(d.getStage().name(), 1L, Long::sum));

        // Value by Stage
        Map<String, Double> dealsValueByStage = new java.util.HashMap<>();
        for (DealStage stage : DealStage.values()) {
            dealsValueByStage.put(stage.name(), 0.0);
        }
        deals.forEach(d -> dealsValueByStage.merge(d.getStage().name(), d.getValue(), Double::sum));

        // Count by Customer Status
        Map<String, Long> customersCountByStatus = new java.util.HashMap<>();
        for (CustomerStatus status : CustomerStatus.values()) {
            customersCountByStatus.put(status.name(), 0L);
        }
        customers.forEach(c -> customersCountByStatus.merge(c.getStatus().name(), 1L, Long::sum));

        return DashboardStats.builder()
                .totalCustomers(totalCustomers)
                .totalLeads(totalLeads)
                .totalDeals(totalDeals)
                .totalPipelineValue(totalPipelineValue)
                .closedWonValue(closedWonValue)
                .dealsCountByStage(dealsCountByStage)
                .dealsValueByStage(dealsValueByStage)
                .customersCountByStatus(customersCountByStatus)
                .build();
    }
}
