package com.server.pagination;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;

import java.util.List;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PagePagination<T> {
    List<T> content;
    long totalPage;
    long totalElements;

    // map dlieu vao response
    public static <T> PagePagination<T> of(Page<?> springPage, List<T> dtoList) {
        return PagePagination.<T>builder()
                .content(dtoList)
                .totalPage(springPage.getTotalPages())
                .totalElements(springPage.getTotalElements())
                .build();
    }
}