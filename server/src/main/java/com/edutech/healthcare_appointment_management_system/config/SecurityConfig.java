package com.edutech.healthcare_appointment_management_system.config;

import com.edutech.healthcare_appointment_management_system.jwt.JwtRequestFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig extends WebSecurityConfigurerAdapter {

    @Autowired private UserDetailsService uds;
    @Autowired private PasswordEncoder pe;
    @Autowired private JwtRequestFilter jwtFilter;

    @Override
    protected void configure(AuthenticationManagerBuilder a) throws Exception {
        a.userDetailsService(uds).passwordEncoder(pe);
    }

    @Override
    protected void configure(HttpSecurity h) throws Exception {
        h.csrf().disable().cors().and()
         .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS).and()
         .authorizeRequests()
           // ── Public: registration & legacy login ───────────────────────
           .antMatchers(HttpMethod.POST, "/api/patient/register").permitAll()
           .antMatchers(HttpMethod.POST, "/api/doctors/register").permitAll()
           .antMatchers(HttpMethod.POST, "/api/receptionist/register").permitAll()
           .antMatchers(HttpMethod.POST, "/api/user/login").permitAll()
           .antMatchers(HttpMethod.POST, "/api/admin/bootstrap").permitAll()
           // ── Public: OTP flow ──────────────────────────────────────────
           .antMatchers("/api/auth/**").permitAll()
           // ── Role-based ───────────────────────────────────────────────
           .antMatchers("/api/patient/**").hasAuthority("PATIENT")
           .antMatchers("/api/doctor/**").hasAuthority("DOCTOR")
           .antMatchers("/api/receptionist/**").hasAuthority("RECEPTIONIST")
           .antMatchers("/api/admin/**").hasAuthority("ADMIN")
           .antMatchers("/api/profile/**").authenticated()
           .anyRequest().authenticated()
         .and()
         .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
    }

    @Bean
    @Override
    public AuthenticationManager authenticationManagerBean() throws Exception {
        return super.authenticationManagerBean();
    }
}