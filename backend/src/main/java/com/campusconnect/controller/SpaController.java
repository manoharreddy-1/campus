package com.campusconnect.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class SpaController {

    @RequestMapping(value = {
        "/login",
        "/signup",
        "/clubs",
        "/clubs/{id}",
        "/events",
        "/events/{id}",
        "/announcements",
        "/achievements",
        "/dashboard",
        "/profile",
        "/admin"
    })
    public String forward() {
        return "forward:/index.html";
    }
}
