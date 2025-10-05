package com.crud.spring_rest_api.service;
import com.crud.spring_rest_api.entity.Product;
import com.crud.spring_rest_api.repo.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
@Service
public class ProductService {
    @Autowired
    private ProductRepository productRepository;

    // GET all products
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // GET a product by ID
    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    // POST a new product
    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    // PUT (update) a product by ID
    public Product updateProduct(Long id, Product productDetails) {
        Product product = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        product.setName(productDetails.getName());
        product.setPrice(productDetails.getPrice());
        return productRepository.save(product);
    }

    // DELETE a product by ID
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        productRepository.delete(product);
    }

    // PATCH (partially update) a product by ID
    public Product patchProduct(Long id, Product productDetails) {
        Product product = productRepository.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        if (productDetails.getName() != null) {
            product.setName(productDetails.getName());
        }
        if (productDetails.getPrice() != 0) {
            product.setPrice(productDetails.getPrice());
        }
        return productRepository.save(product);
    }

}
