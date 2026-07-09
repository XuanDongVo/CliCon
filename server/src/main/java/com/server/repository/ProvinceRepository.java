package com.server.repository;

import com.server.entity.Province;
import org.springframework.data.jpa.repository.JpaRepository;


public interface ProvinceRepository extends JpaRepository<Province, Integer> {
}