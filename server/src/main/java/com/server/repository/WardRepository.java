package com.server.repository;

import com.server.entity.District;
import com.server.entity.Ward;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

public interface WardRepository extends JpaRepository<Ward, String> {
    @Query("SELECT w FROM Ward w WHERE w.district.districtId = :districtId")
    List<Ward> findByDistrictId(@Param("districtId") Integer districtId);
}
