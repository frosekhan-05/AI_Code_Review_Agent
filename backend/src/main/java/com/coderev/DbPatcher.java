package com.coderev;

import com.coderev.model.User;
import com.coderev.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class DbPatcher implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("--- Running DbPatcher ---");
        List<User> users = userRepository.findAll();
        boolean updated = false;
        for (User user : users) {
            if (!user.isActive()) {
                System.out.println("Patching user: " + user.getEmail() + " to active=true");
                user.setActive(true);
                updated = true;
            }
            if (!"ROLE_ADMIN".equals(user.getRole())) {
                System.out.println("Patching user: " + user.getEmail() + " to ROLE_ADMIN so you can test the dashboard!");
                user.setRole("ROLE_ADMIN");
                updated = true;
            }
        }
        if (updated) {
            userRepository.saveAll(users);
            System.out.println("--- DbPatcher completed! You can now log in as an Admin ---");
        } else {
            System.out.println("--- DbPatcher: No updates needed ---");
        }
    }
}
