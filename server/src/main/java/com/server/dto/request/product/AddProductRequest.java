package com.server.dto.request.product;

import com.server.entity.Category;
import com.server.entity.Image;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Builder
@Getter
@Setter
public class AddProductRequest {
    String name;
    String size;
    String material;
    int quantity;
    double price;
    List<MultipartFile> images;
    Category category;
}
