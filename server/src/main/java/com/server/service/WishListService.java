package com.server.service;

import com.server.dto.response.order.OrderHistoryItemResponse;
import com.server.entity.Product;
import com.server.entity.User;
import com.server.entity.WishList;
import com.server.exception.AppException;
import com.server.exception.ErrorCode;
import com.server.repository.ProductRepository;
import com.server.repository.WishListRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WishListService {

	private final WishListRepository wishListRepository;
	private final ProductRepository productRepository;

	public List<OrderHistoryItemResponse> getMyWishList(String userId) {
		return wishListRepository.findByUser_IdOrderByCreatedAtDesc(userId)
				.stream()
				.map(this::toWishlistItemResponse)
				.toList();
	}

	public long getMyWishListCount(String userId) {
		return wishListRepository.countByUser_Id(userId);
	}

	@Transactional
	public boolean toggleWishList(String userId, String productId) {
		if (wishListRepository.existsByUser_IdAndProduct_Id(userId, productId)) {
			wishListRepository.deleteByUser_IdAndProduct_Id(userId, productId);
			return false;
		}

		Product product = productRepository.findById(productId)
				.orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

		WishList wishList = new WishList();
		User user = new User();
		user.setId(userId);
		wishList.setUser(user);
		wishList.setProduct(product);
		wishList.setInStock(product.getQuantity() > 0);
		wishListRepository.save(wishList);
		return true;
	}
	
	@Transactional
	public void removeFromWishList(String userId, String productId) {
		wishListRepository.deleteByUser_IdAndProduct_Id(userId, productId);
	}

	private OrderHistoryItemResponse toWishlistItemResponse(WishList wishList) {
		Product product = wishList.getProduct();
		String image = product.getImages() == null || product.getImages().isEmpty()
				? null
				: product.getImages().get(0).getUrl();

		return new OrderHistoryItemResponse(
				null,
				product.getId(),
				product.getName(),
				1,
				product.getPrice(),
				image
		);
	}
}
