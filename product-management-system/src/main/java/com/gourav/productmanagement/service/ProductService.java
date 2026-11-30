package com.gourav.productmanagement.service;

import com.gourav.productmanagement.dto.ProductDTO;
import java.math.BigDecimal;
import java.util.List;

public interface ProductService {
    ProductDTO create(ProductDTO dto);
    List<ProductDTO> getAll();
    ProductDTO getById(Integer id);
    ProductDTO update(Integer id, ProductDTO dto);
    void delete(Integer id);
    List<ProductDTO> findByMinimumPrice(BigDecimal minPrice);
    List<ProductDTO> findByCategory(String category);
    List<ProductDTO> getTopStock(Integer limit);
}
