package com.crm.backend.config;

import com.crm.backend.model.*;
import com.crm.backend.repository.CustomerRepository;
import com.crm.backend.repository.DealRepository;
import com.crm.backend.repository.InteractionRepository;
import com.crm.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private InteractionRepository interactionRepository;

    @Autowired
    private DealRepository dealRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            System.out.println("Database already contains users. Skipping data seeding.");
            return;
        }

        System.out.println("Seeding database with default CRM data...");

        // 1. Create Users
        User admin = User.builder()
                .username("admin")
                .email("admin@crm.com")
                .password(passwordEncoder.encode("Admin@123"))
                .role(Role.ROLE_ADMIN)
                .build();

        User salesRep1 = User.builder()
                .username("salesrep")
                .email("salesrep@crm.com")
                .password(passwordEncoder.encode("Sales@123"))
                .role(Role.ROLE_USER)
                .build();

        User salesRep2 = User.builder()
                .username("john_doe")
                .email("john@crm.com")
                .password(passwordEncoder.encode("Sales@123"))
                .role(Role.ROLE_USER)
                .build();

        userRepository.saveAll(List.of(admin, salesRep1, salesRep2));

        // 2. Create Customers for SalesRep1
        Customer c1 = Customer.builder()
                .firstName("Alice")
                .lastName("Johnson")
                .email("alice@acme.com")
                .phone("+1-555-0199")
                .company("Acme Corp")
                .status(CustomerStatus.LEAD)
                .owner(salesRep1)
                .build();

        Customer c2 = Customer.builder()
                .firstName("Bob")
                .lastName("Smith")
                .email("bob@beta.com")
                .phone("+1-555-0142")
                .company("Beta Group")
                .status(CustomerStatus.CUSTOMER)
                .owner(salesRep1)
                .build();

        Customer c3 = Customer.builder()
                .firstName("Charlie")
                .lastName("Brown")
                .email("charlie@peanuts.org")
                .phone("+1-555-0177")
                .company("Peanuts LLC")
                .status(CustomerStatus.CONTACT)
                .owner(salesRep1)
                .build();

        // Create Customers for SalesRep2
        Customer c4 = Customer.builder()
                .firstName("Diana")
                .lastName("Prince")
                .email("diana@waynecorp.com")
                .phone("+1-555-0155")
                .company("Wayne Enterprises")
                .status(CustomerStatus.CUSTOMER)
                .owner(salesRep2)
                .build();

        Customer c5 = Customer.builder()
                .firstName("Ethan")
                .lastName("Hunt")
                .email("ethan@imf.org")
                .phone("+1-555-0188")
                .company("IMF Solutions")
                .status(CustomerStatus.CHURNED)
                .owner(salesRep2)
                .build();

        customerRepository.saveAll(List.of(c1, c2, c3, c4, c5));

        // 3. Create Interactions
        Interaction i1 = Interaction.builder()
                .customer(c1)
                .user(salesRep1)
                .type(InteractionType.CALL)
                .notes("Cold call introduction. Alice was interested in our enterprise pricing tier and requested a follow-up email.")
                .date(LocalDateTime.now().minusDays(5))
                .build();

        Interaction i2 = Interaction.builder()
                .customer(c1)
                .user(salesRep1)
                .type(InteractionType.EMAIL)
                .notes("Sent initial quote and brochure detailing product services.")
                .date(LocalDateTime.now().minusDays(3))
                .build();

        Interaction i3 = Interaction.builder()
                .customer(c2)
                .user(salesRep1)
                .type(InteractionType.MEETING)
                .notes("Onboard meeting. Walked Bob through the initial dashboard setup and license distributions.")
                .date(LocalDateTime.now().minusDays(10))
                .build();

        Interaction i4 = Interaction.builder()
                .customer(c4)
                .user(salesRep2)
                .type(InteractionType.NOTE)
                .notes("Diana requested custom audit consulting. Left a note to draft security proposal document.")
                .date(LocalDateTime.now().minusDays(2))
                .build();

        interactionRepository.saveAll(List.of(i1, i2, i3, i4));

        // 4. Create Deals
        Deal d1 = Deal.builder()
                .title("Acme Enterprise Licenses")
                .value(12000.0)
                .stage(DealStage.PROPOSAL)
                .expectedCloseDate(LocalDateTime.now().plusDays(20))
                .customer(c1)
                .build();

        Deal d2 = Deal.builder()
                .title("Beta Group Upgrade Package")
                .value(4500.0)
                .stage(DealStage.CLOSED_WON)
                .expectedCloseDate(LocalDateTime.now().minusDays(1))
                .customer(c2)
                .build();

        Deal d3 = Deal.builder()
                .title("Wayne Consulting Contract")
                .value(25000.0)
                .stage(DealStage.NEGOTIATION)
                .expectedCloseDate(LocalDateTime.now().plusDays(10))
                .customer(c4)
                .build();

        Deal d4 = Deal.builder()
                .title("IMF Cloud Migration Pilot")
                .value(6000.0)
                .stage(DealStage.CLOSED_LOST)
                .expectedCloseDate(LocalDateTime.now().minusDays(15))
                .customer(c5)
                .build();

        dealRepository.saveAll(List.of(d1, d2, d3, d4));

        System.out.println("Data seeding complete!");
    }
}
