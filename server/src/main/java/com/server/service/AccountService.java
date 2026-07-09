package com.server.service;

import com.server.dto.response.AccountResponse;
import com.server.entity.User;
import com.server.repository.UserRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AccountService {
    UserRepository userRepository;

    public List<AccountResponse> getAllAccount() {
        List<User> users = userRepository.findByStatus("ACTIVE");
        List<AccountResponse> data = new ArrayList<>();

        for (User u : users) {
            AccountResponse accountResponse = AccountResponse.builder()
                    .id(u.getId())
                    .name(u.getUsername())
                    .email(u.getEmail())
                    .role(u.getUserRoles().getFirst().toString())
                    .build();
            data.add(accountResponse);
        }

        return data;
    }

    public void removeAccount(String id) {
        User user = userRepository.findById(id).orElse(null);
        user.setStatus("INACTIVE");
        userRepository.save(user);
    }
}
