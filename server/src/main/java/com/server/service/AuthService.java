package com.server.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.server.dto.TokenPayload;
import com.server.dto.request.auth.GoogleLoginRequest;
import com.server.dto.request.auth.LoginRequest;
import com.server.dto.request.auth.SignUpRequest;
import com.server.dto.response.LoginResponse;
import com.server.entity.DailySubscribe;
import com.server.entity.SellerApprovalRequest;
import com.server.enums.SellerApprovalStatus;
import com.server.repository.SellerApprovalRequestRepository;
import org.springframework.web.multipart.MultipartFile;
import com.server.entity.Role;
import com.server.entity.User;
import com.server.entity.UserRole;
import com.server.exception.AppException;
import com.server.exception.ErrorCode;
import com.server.repository.*;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final TokenService tokenService;
    private final JwtDecoder jwtDecoder;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final DailySubscribeRepository dailySubscribeRepository;
    private final SellerApprovalRequestRepository sellerApprovalRequestRepository;
    private final CloudinaryService cloudinaryService;

    @Value("${google.client-id}")
    private String googleClientId;

    public boolean isUsernameAvailable(String username) {
        return !userRepository.existsByUsername(username);
    }

    @Transactional
    public void register(SignUpRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.USER_ALREADY_EXISTS);
        }

        String requestedRole = request.getRole();

        if (requestedRole != null && requestedRole.equalsIgnoreCase("SELLER")) {
            throw new AppException(ErrorCode.INVALID_ROLE);
        }

        User user = new User();
        user.setUsername(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        userRepository.save(user);

        Role role = roleRepository.findByRoleName("USER")
                .orElseThrow(() -> new AppException(ErrorCode.INTERNAL_SERVER_ERROR));

        UserRole userRole = new UserRole();
        userRole.setUser(user);
        userRole.setRole(role);
        userRoleRepository.save(userRole);

        DailySubscribe dailySubscribe = new DailySubscribe();
        dailySubscribe.setEmail(request.getEmail());
        dailySubscribe.setUserId(user.getId());
        dailySubscribeRepository.save(dailySubscribe);
    }

    private Role resolveRegisterRole(String requestedRole) {
        String roleName = (requestedRole == null || requestedRole.isBlank())
                ? "USER"
                : requestedRole.trim().toUpperCase();

        // Không cho đăng ký ADMIN từ FE để tránh leo quyền.
        if (!roleName.equals("USER") && !roleName.equals("SELLER")) {
            throw new AppException(ErrorCode.INVALID_ROLE);
        }

        return roleRepository.findByRoleName(roleName)
                .orElseThrow(() -> new AppException(ErrorCode.INTERNAL_SERVER_ERROR));
    }

    public LoginResponse login(LoginRequest request) {
        Authentication authenticationToken = UsernamePasswordAuthenticationToken.unauthenticated(
                request.getEmail(),
                request.getPassword()
        );

        Authentication authentication = authenticationManager.authenticate(authenticationToken);

        User user = (User) authentication.getPrincipal();

        if (user == null) {
            throw new AppException(ErrorCode.USER_NOT_FOUND);
        }

        return generateLoginResponse(user);
    }

    public LoginResponse loginWithGoogle(GoogleLoginRequest request) {
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(),
                    GsonFactory.getDefaultInstance()
            )
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            GoogleIdToken idToken = verifier.verify(request.getIdToken());

            if (idToken == null) {
                throw new AppException(ErrorCode.INVALID_TOKEN);
            }

            GoogleIdToken.Payload payload = idToken.getPayload();

            String email = payload.getEmail();
            Boolean emailVerified = payload.getEmailVerified();
            String name = (String) payload.get("name");
            String picture = (String) payload.get("picture");

            if (email == null || !Boolean.TRUE.equals(emailVerified)) {
                throw new AppException(ErrorCode.INVALID_TOKEN);
            }

            User user = userRepository.findByEmail(email)
                    .orElse(null);

            if (user == null) {
                user = createGoogleUser(email, name, picture);

                // sub daily auction (temp)
                DailySubscribe dailySubscribe = new DailySubscribe();
                dailySubscribe.setEmail(email);
                dailySubscribe.setUserId(user.getId());
                dailySubscribeRepository.save(dailySubscribe);
            }

            return generateLoginResponse(user);

        } catch (AppException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }
    }

    private User createGoogleUser(String email, String name, String picture) {
        User user = new User();

        String username = buildUniqueUsername(name, email);

        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setAvatarUrl(picture);

        userRepository.save(user);

        Role role = roleRepository.findByRoleName("USER")
                .orElseThrow(() -> new AppException(ErrorCode.INTERNAL_SERVER_ERROR));

        UserRole userRole = new UserRole();
        userRole.setUser(user);
        userRole.setRole(role);
        userRoleRepository.save(userRole);

        return user;
    }

    private String buildUniqueUsername(String name, String email) {
        String baseUsername;

        if (name != null && !name.isBlank()) {
            baseUsername = name.trim()
                    .toLowerCase()
                    .replaceAll("\\s+", "");
        } else {
            baseUsername = email.substring(0, email.indexOf("@"));
        }

        String username = baseUsername;
        int count = 1;

        while (userRepository.existsByUsername(username)) {
            username = baseUsername + count;
            count++;
        }

        return username;
    }

    private LoginResponse generateLoginResponse(User user) {
        TokenPayload accessToken = jwtService.generateAccessToken(user);
        TokenPayload refreshToken = jwtService.generateRefreshToken(user);

        tokenService.storeRefreshToken(
                refreshToken.getJwtId(),
                refreshToken.getExpiresAt()
        );

        List<String> roles = user.getAuthorities()
                .stream()
                .map(authority -> authority.getAuthority().replace("ROLE_", ""))
                .toList();

        return LoginResponse.builder()
                .accessToken(accessToken.getToken())
                .refreshToken(refreshToken.getToken())
                .userId(user.getId())
                .roles(roles)
                .build();
    }

    public String refreshAccessToken(String refreshToken) {
        Jwt jwt;
        try {
            jwt = jwtDecoder.decode(refreshToken);
        } catch (JwtException ex) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }

        String jwtId = jwt.getClaim("jwtId");

        if (!tokenService.isRefreshTokenValid(jwtId)) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }

        tokenService.revokeRefreshToken(jwtId);

        User user = userRepository.findById(jwt.getSubject())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        return jwtService.generateAccessToken(user).getToken();
    }

    public void logout(String accessToken, String refreshToken, HttpServletResponse response) {
        if (accessToken != null && jwtService.isValidToken(accessToken)) {
            Jwt jwt = jwtService.extractToken(accessToken);
            String accessJti = jwt.getClaim("jwtId");
            Instant accessExp = jwt.getExpiresAt();
            long ttl = Duration.between(Instant.now(), accessExp).getSeconds();

            if (ttl > 0) {
                tokenService.blacklistAccessToken(accessJti, accessExp);
            }
        }

        if (refreshToken != null && jwtService.isValidToken(refreshToken)) {
            Jwt jwt = jwtService.extractToken(refreshToken);
            tokenService.revokeRefreshToken(jwt.getClaim("jwtId"));
        }

        ResponseCookie clearAccessCookie = ResponseCookie.from("accessToken", "")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(0)
                .build();

        ResponseCookie clearRefreshCookie = ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(false)
                .path("/v1/auth/refresh")
                .maxAge(0)
                .build();

        response.addHeader("Set-Cookie", clearAccessCookie.toString());
        response.addHeader("Set-Cookie", clearRefreshCookie.toString());
    }

    public User checkMe(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
    }

    @Transactional
    public void registerSellerPending(
            String name,
            String email,
            String password,
            MultipartFile businessLicense
    ) throws IOException {
        if (userRepository.existsByEmail(email)) {
            throw new AppException(ErrorCode.USER_ALREADY_EXISTS);
        }

        if (name == null || name.isBlank()) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        if (email == null || email.isBlank()) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        if (password == null || password.length() < 6) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        if (businessLicense == null || businessLicense.isEmpty()) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        String contentType = businessLicense.getContentType();

        if (contentType == null || !contentType.startsWith("image/")) {
            throw new AppException(ErrorCode.VALIDATION_ERROR);
        }

        User user = new User();
        user.setUsername(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));

        userRepository.save(user);

        // Chưa duyệt thì chỉ cấp USER trước, KHÔNG cấp SELLER
        Role userRoleEntity = roleRepository.findByRoleName("USER")
                .orElseThrow(() -> new AppException(ErrorCode.INTERNAL_SERVER_ERROR));

        UserRole userRole = new UserRole();
        userRole.setUser(user);
        userRole.setRole(userRoleEntity);
        userRoleRepository.save(userRole);

        String businessLicenseUrl = cloudinaryService.uploadImage(businessLicense);

        SellerApprovalRequest approvalRequest = new SellerApprovalRequest();
        approvalRequest.setUser(user);
        approvalRequest.setBusinessLicenseUrl(businessLicenseUrl);
        approvalRequest.setStatus(SellerApprovalStatus.PENDING);

        sellerApprovalRequestRepository.save(approvalRequest);

        DailySubscribe dailySubscribe = new DailySubscribe();
        dailySubscribe.setEmail(email);
        dailySubscribe.setUserId(user.getId());
        dailySubscribeRepository.save(dailySubscribe);
    }
}