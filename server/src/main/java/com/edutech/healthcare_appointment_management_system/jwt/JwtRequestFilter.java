package com.edutech.healthcare_appointment_management_system.jwt;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.MalformedJwtException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
@Component
public class JwtRequestFilter extends OncePerRequestFilter {
    @Autowired @Lazy private UserDetailsService uds;
    @Autowired private JwtUtil jwtUtil;
    @Override
    protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain)
            throws ServletException,IOException {
        String header=req.getHeader("Authorization");
        String username=null,jwt=null;
        if(header!=null&&header.startsWith("Bearer ")){
            jwt=header.substring(7);
            try{username=jwtUtil.extractUsername(jwt);}
            catch(ExpiredJwtException|MalformedJwtException e){logger.warn("JWT: "+e.getMessage());}
        }
        if(username!=null&&SecurityContextHolder.getContext().getAuthentication()==null){
            UserDetails ud=uds.loadUserByUsername(username);
            if(jwtUtil.validateToken(jwt,ud)){
                String role=jwtUtil.extractRole(jwt);
                UsernamePasswordAuthenticationToken auth=
                    new UsernamePasswordAuthenticationToken(ud,null,AuthorityUtils.createAuthorityList(role));
                auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(req));
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        chain.doFilter(req,res);
    }
}