package com.example.ems.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Controller to handle web page navigation.
 * Forwards the root URL request to the static index.html landing page.
 * Uses standard SLF4J logger definitions.
 */
@Controller
public class ViewController {

    private static final Logger log = LoggerFactory.getLogger(ViewController.class);

    /**
     * Maps the root context URL (/) and forwards the request to index.html
     */
    @GetMapping("/")
    public String index() {
        log.info("Root path (/) accessed. Forwarding to static index.html");
        return "forward:/index.html";
    }
}
