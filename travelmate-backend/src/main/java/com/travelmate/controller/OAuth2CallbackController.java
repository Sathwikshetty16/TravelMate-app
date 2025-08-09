// import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
// import org.springframework.security.core.annotation.AuthenticationPrincipal;
// import org.springframework.security.oauth2.core.user.OAuth2User;
// import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.RestController;
// import org.springframework.http.ResponseEntity;
// import java.util.*;
// import com.travelmate.model.User;
// import org.springframework.beans.factory.annotation.Autowired;
// import com.travelmate.service.AuthService;
// import com.travelmate.service.JWTService;
// import java.util.Optional;

// @RestController
// public class OAuth2CallbackController {

//     @Autowired
//     private AuthService authService;

//     @Autowired
//     private JWTService jwtService;

//     @GetMapping("/api/auth/oauth/callback")
//     public ResponseEntity<Map<String, Object>> oauthSuccess(@AuthenticationPrincipal OAuth2User principal) {
//         // Handle the OAuth2 callback
//         Map<String, Object> userInfo = principal.getAttributes();
//         // You can get the user's email, name, etc. from the userInfo map
//         String email = (String) userInfo.get("email");

//         // Check if the user exists in your database
//         Optional<User> maybeUser = authService.findByEmail(email);
//         if (maybeUser.isPresent()) {
//             User user = maybeUser.get();
//             String jwt = jwtService.createAccessToken(user);
//             Map<String, Object> result = new HashMap<>();
//             result.put("token", jwt);
//             result.put("user", Map.of(
//                 "id", user.getId(),
//                 "username", user.getUsername(),
//                 "email", user.getEmail()
//             ));
//             return ResponseEntity.ok(result);
//         } else {
//             // If the user doesn't exist, you can create a new user or handle it accordingly
//             // For example, you can return an error or redirect to a registration page
//             return ResponseEntity.badRequest().build();
//         }
//     }
// }