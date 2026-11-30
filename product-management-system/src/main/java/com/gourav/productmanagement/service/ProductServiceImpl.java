package com.gourav.productmanagement.service;

import com.gourav.productmanagement.dto.ProductDTO;
import com.gourav.productmanagement.entity.Product;
import com.gourav.productmanagement.exception.ResourceNotFoundException;
import com.gourav.productmanagement.repository.ProductRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {
    private final ProductRepository repository;
    public ProductServiceImpl(ProductRepository repository) { this.repository = repository; }

    @Override public ProductDTO create(ProductDTO dto) {
        Product product = new Product(null, clean(dto.getProductName()), clean(dto.getCategory()),
            dto.getPrice(), dto.getQuantity());
        return toDto(repository.save(product));
    }

    @Override @Transactional(readOnly = true) public List<ProductDTO> getAll() {
        return repository.findAll().stream().map(this::toDto).toList();
    }

    @Override @Transactional(readOnly = true) public ProductDTO getById(Integer id) {
        return toDto(findProduct(id));
    }

    @Override public ProductDTO update(Integer id, ProductDTO dto) {
        Product product = findProduct(id);
        product.setProductName(clean(dto.getProductName()));
        product.setCategory(clean(dto.getCategory()));
        product.setPrice(dto.getPrice());
        product.setQuantity(dto.getQuantity());
        return toDto(repository.save(product));
    }

    @Override public void delete(Integer id) {
        Product product = findProduct(id);
        repository.delete(product);
    }

    @Override @Transactional(readOnly = true) public List<ProductDTO> findByMinimumPrice(BigDecimal minPrice) {
        if (minPrice == null || minPrice.compareTo(BigDecimal.ZERO) < 0)
            throw new IllegalArgumentException("Minimum price cannot be negative.");
        return repository.findByPriceGreaterThanEqual(minPrice).stream().map(this::toDto).toList();
    }

    @Override @Transactional(readOnly = true) public List<ProductDTO> findByCategory(String category) {
        if (category == null || category.isBlank()) throw new IllegalArgumentException("Category is required.");
        return repository.findByCategoryIgnoreCase(category.trim()).stream().map(this::toDto).toList();
    }

    @Override @Transactional(readOnly = true) public List<ProductDTO> getTopStock(Integer limit) {
        if (limit == null || limit < 1 || limit > 100) throw new IllegalArgumentException("Limit must be between 1 and 100.");
        return repository.findByOrderByQuantityDesc(PageRequest.of(0, limit)).stream().map(this::toDto).toList();
    }

    private Product findProduct(Integer id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
    }
    private ProductDTO toDto(Product p) {
        return new ProductDTO(p.getProductId(), p.getProductName(), p.getCategory(), p.getPrice(), p.getQuantity());
    }
    private String clean(String value) { return value == null ? null : value.trim(); }
}
