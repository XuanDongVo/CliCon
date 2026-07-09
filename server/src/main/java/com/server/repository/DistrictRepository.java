package com.server.repository;

import com.server.entity.District;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DistrictRepository extends JpaRepository<District, Integer> {
    @Query("SELECT d FROM District d WHERE d.province.provinceId = :provinceId")
    List<District> findByProvinceId(@Param("provinceId") Integer provinceId);
}
