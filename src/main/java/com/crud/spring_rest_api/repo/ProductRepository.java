package com.crud.spring_rest_api.repo;
import com.crud.spring_rest_api.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ProductRepository extends JpaRepository<Product, Long> {

}
