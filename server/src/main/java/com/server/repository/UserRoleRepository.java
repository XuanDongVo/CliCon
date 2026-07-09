package com.server.repository;

import com.server.entity.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRoleRepository extends JpaRepository<UserRole, String> {

    boolean existsByUserIdAndRoleRoleName(String userId, String roleName);
}