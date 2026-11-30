package com.gourav.productmanagement.controller;

import com.gourav.productmanagement.dto.ProductDTO;
import com.gourav.productmanagement.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {
    private final ProductService service;
    public ProductController(ProductService service) { this.service = service; }

    @PostMapping
    public ResponseEntity<ProductDTO> create(@Valid @RequestBody ProductDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto));
    }

    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{productId}")
    public ResponseEntity<ProductDTO> getById(@PathVariable Integer productId) {
        return ResponseEntity.ok(service.getById(productId));
    }

    @PutMapping("/{productId}")
    public ResponseEntity<ProductDTO> update(@PathVariable Integer productId, @Valid @RequestBody ProductDTO dto) {
        return ResponseEntity.ok(service.update(productId, dto));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> delete(@PathVariable Integer productId) {
        service.delete(productId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/price")
    public ResponseEntity<List<ProductDTO>> byMinimumPrice(@RequestParam BigDecimal minPrice) {
        return ResponseEntity.ok(service.findByMinimumPrice(minPrice));
    }

    @GetMapping("/reports/category")
    public ResponseEntity<List<ProductDTO>> byCategory(@RequestParam String category) {
        return ResponseEntity.ok(service.findByCategory(category));
    }

    @GetMapping("/reports/top-stock")
    public ResponseEntity<List<ProductDTO>> topStock(@RequestParam(defaultValue = "5") Integer limit) {
        return ResponseEntity.ok(service.getTopStock(limit));
    }
}
