package com.assetdesk.equipment;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.assetdesk.audit.AuditLogDto;

import java.util.List;

@RestController
@RequestMapping("/api/equipment")
public class EquipmentController {

    private final EquipmentService equipmentService;

    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }

    @GetMapping
    public List<EquipmentDto> getAll(@RequestParam(required = false) EquipmentStatus status,
                                     @RequestParam(required = false) EquipmentType type,
                                     @RequestParam(required = false) String search) {
        return equipmentService.findAll(status, type, search);
    }

    @GetMapping("/{id}")
    public EquipmentDto getById(@PathVariable Long id) {
        return equipmentService.findById(id);
    }

@GetMapping("/{id}/history")
    public List<AuditLogDto> getHistory(@PathVariable Long id) {
        return equipmentService.getHistory(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EquipmentDto create(@Valid @RequestBody EquipmentRequest request) {
        return equipmentService.create(request);
    }

    @PutMapping("/{id}")
    public EquipmentDto update(@PathVariable Long id, @Valid @RequestBody EquipmentRequest request) {
        return equipmentService.update(id, request);
    }
}
