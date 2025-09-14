package com.yama.backend.config;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*", maxAge = 3600)
public class CorsController {
    
    @RequestMapping(value = "/api/public/products", method = RequestMethod.OPTIONS)
    public void handleOptions() {
        // This method handles preflight OPTIONS requests
    }
}
