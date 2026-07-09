package com.server.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Collections;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public String uploadImage(MultipartFile file) throws IOException {
        String publicValue = UUID.randomUUID().toString();
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "public_id", "avatar_" + publicValue,
                "folder", "avatars"
        ));
        return uploadResult.get("secure_url").toString();
    }

    public String uploadProductImage(MultipartFile file) throws IOException {
        String publicValue = UUID.randomUUID().toString();
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "public_id", "product_" + publicValue,
                "folder", "avatars"
        ));
        return uploadResult.get("secure_url").toString();
    }

    public String uploadAuctionImage(MultipartFile file) throws IOException {
        String publicValue = UUID.randomUUID().toString();
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "public_id", "auction_" + publicValue,
                "folder", "auction_products"
        ));
        return uploadResult.get("secure_url").toString();
    }

    public record UploadedImage(String url, String publicId) {}

    public UploadedImage uploadAuctionImageWithMeta(MultipartFile file) throws IOException {
        String publicValue = UUID.randomUUID().toString();
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "public_id", "auction_" + publicValue,
                "folder", "auction_products"
        ));

        String url = uploadResult.get("secure_url").toString();
        String publicId = uploadResult.get("public_id").toString();
        return new UploadedImage(url, publicId);
    }

    public void deleteByPublicId(String publicId) {
        if (publicId == null || publicId.isBlank()) {
            return;
        }

        try {
            cloudinary.uploader().destroy(publicId, Collections.emptyMap());
        } catch (Exception ignored) {
            // Best-effort cleanup
        }
    }
}
