package com.travelmate.service;

import java.security.KeyPair;
import java.security.PublicKey;
import java.time.Instant;
import java.util.Date;
import java.util.Map;

import com.travelmate.model.User;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.SignatureAlgorithm;

@Service
public class JWTService {
    private static final SignatureAlgorithm alg = Jwts.SIG.RS512;
    private KeyPair pair;
    private static final Integer ACCESS_EXPIRY_SECONDS = 30 * 60; // 30 minutes
    private static final Integer REFRESH_EXPIRY_SECONDS = 7 * 24 * 60 * 60; // 7 days

    public JWTService() {
        pair = alg.keyPair().build();
    }

    public PublicKey getPublicKey() {
        return pair.getPublic();
    }

    public String createAccessToken(User user) {
        return Jwts.builder()
                    .signWith(pair.getPrivate(), alg)
                    .subject(user.getUsername())
                    .claims(Map.of(
                        "userId", user.getId(),
                        "username", user.getUsername(),
                        "email", user.getEmail()
                    ))
                    .expiration(Date.from(Instant.now().plusSeconds(ACCESS_EXPIRY_SECONDS)))
                    .compact();
    }

    public String createNewAccessToken(String refreshToken) {
        try {
            var parsedRefreshToken = Jwts.parser()
                                            .verifyWith(pair.getPublic())
                                            .build()
                                            .parseSignedClaims(refreshToken);
            return Jwts.builder()
                        .signWith(pair.getPrivate(), alg)
                        .subject(parsedRefreshToken.getPayload().getSubject())
                        .claims(parsedRefreshToken.getPayload())
                        .expiration(Date.from(Instant.now().plusSeconds(ACCESS_EXPIRY_SECONDS)))
                        .compact();
        } catch (Exception e) {
            throw new RuntimeException("Invalid refresh token", e);
        }
    }

    public String createRefreshToken(User user) {
        return Jwts.builder()
                    .signWith(pair.getPrivate(), alg)
                    .subject(user.getUsername())
                    .claims(Map.of(
                        "userId", user.getId(),
                        "username", user.getUsername(),
                        "email", user.getEmail()
                    ))
                    .expiration(Date.from(Instant.now().plusSeconds(REFRESH_EXPIRY_SECONDS)))
                    .compact();
    }

    public String getUsernameFromToken(String token) {
        try {
            var parsedToken = Jwts.parser()
                                    .verifyWith(pair.getPublic())
                                    .build()
                                    .parseSignedClaims(token);
            return parsedToken.getPayload().getSubject();
        } catch (Exception e) {
            throw new RuntimeException("Invalid token", e);
        }
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                .verifyWith(pair.getPublic())
                .build()
                .parseSignedClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public Map<String, Object> getClaimsFromToken(String token) {
        try {
            var parsedToken = Jwts.parser()
                                    .verifyWith(pair.getPublic())
                                    .build()
                                    .parseSignedClaims(token);
            return parsedToken.getPayload();
        } catch (Exception e) {
            throw new RuntimeException("Invalid token", e);
        }
    }
}
