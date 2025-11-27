package com.example.sisventas.service;


import com.example.sisventas.dto.JwtResponseDTO;
import com.example.sisventas.dto.LoginRequestDTO;
import com.example.sisventas.dto.RegisterRequestDTO;

public interface AuthService {
    JwtResponseDTO authenticateUser(LoginRequestDTO loginRequest);
    String registerUser(RegisterRequestDTO registerRequest);
    boolean isUsernameAvailable(String username);
    boolean isEmailAvailable(String email);
}
