package com.crm.backend.dto;

import lombok.Builder;
import lombok.Data;

import java.util.Map;

@Data
@Builder
public class DashboardStats {
    private long totalCustomers;
    private long totalLeads;
    private long totalDeals;
    private double totalPipelineValue;
    private double closedWonValue;
    private Map<String, Long> dealsCountByStage;
    private Map<String, Double> dealsValueByStage;
    private Map<String, Long> customersCountByStatus;
}
