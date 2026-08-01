package com.coderev.config;

import com.coderev.model.User;
import com.coderev.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Override
    public void run(String... args) throws Exception {
        String adminEmail = "admin@coderev.ai";
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = new User();
            admin.setName("Administrator");
            admin.setEmail(adminEmail);
            admin.setPassword(encoder.encode("Admin@123"));
            admin.setRole("admin");
            userRepository.save(admin);
            
            System.out.println("✅ Default Admin User seeded successfully!");
            System.out.println("   Email:    " + adminEmail);
            System.out.println("   Password: Admin@123");
        }
    }
}
