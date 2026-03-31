package com.edutech.healthcare_appointment_management_system.jwt;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import com.edutech.healthcare_appointment_management_system.entity.User;
import com.edutech.healthcare_appointment_management_system.repository.UserRepository;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
@Component
public class JwtUtil {
    private final String SECRET="healthcareSecretKey2024SecureJwtTokenForHMS";
    private final long EXPIRY=1000L*60*60*10;
    @Autowired private UserRepository userRepository;
    public String generateToken(UserDetails ud){
        Map<String,Object> claims=new HashMap<>();
        userRepository.findByUsername(ud.getUsername()).ifPresent(u->{
            claims.put("role",u.getRole());
            claims.put("userId",u.getId());
            claims.put("customId",u.getCustomId());
            claims.put("name",u.getName());
            claims.put("email",u.getEmail());
        });
        return Jwts.builder().setClaims(claims).setSubject(ud.getUsername())
            .setIssuedAt(new Date()).setExpiration(new Date(System.currentTimeMillis()+EXPIRY))
            .signWith(SignatureAlgorithm.HS256,SECRET).compact();
    }
    public boolean validateToken(String t,UserDetails ud){return extractUsername(t).equals(ud.getUsername())&&!isExpired(t);}
    public String extractUsername(String t){return claims(t).getSubject();}
    public String extractRole(String t){return (String)claims(t).get("role");}
    public Long extractUserId(String t){Object o=claims(t).get("userId");return o instanceof Integer?((Integer)o).longValue():(Long)o;}
    private boolean isExpired(String t){return claims(t).getExpiration().before(new Date());}
    private Claims claims(String t){return Jwts.parser().setSigningKey(SECRET).parseClaimsJws(t).getBody();}
}