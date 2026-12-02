package com.assetdesk.equipment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    boolean existsBySerialNumber(String serialNumber);

    boolean existsBySerialNumberAndIdNot(String serialNumber, Long id);

    @Query("""
            select e from Equipment e
            where (:status is null or e.status = :status)
              and (:type is null or e.type = :type)
              and (:search is null
                   or lower(e.serialNumber) like lower(concat('%', :search, '%'))
                   or lower(e.brand) like lower(concat('%', :search, '%'))
                   or lower(e.model) like lower(concat('%', :search, '%')))
            order by e.id desc
            """)
    List<Equipment> search(@Param("status") EquipmentStatus status,
                           @Param("type") EquipmentType type,
                           @Param("search") String search);

    List<Equipment> findByWarrantyEndDateBetweenAndStatusNotOrderByWarrantyEndDateAsc(
            LocalDate from, LocalDate to, EquipmentStatus status);
}
