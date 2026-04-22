package com.iskcon.temple.controller;

import com.iskcon.temple.model.Event;
import com.iskcon.temple.model.EventRegistration;
import com.iskcon.temple.model.User;
import com.iskcon.temple.repository.EventRepository;
import com.iskcon.temple.repository.EventRegistrationRepository;
import com.iskcon.temple.repository.UserRepository;
import com.iskcon.temple.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;
import java.util.HashMap;
import java.util.Map;
import java.util.ArrayList;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository eventRegistrationRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final String UPLOAD_DIR = "uploads/events/";
    private final String BACKEND_URL = "http://localhost:8081";

    public EventController(EventRepository eventRepository,
                           EventRegistrationRepository eventRegistrationRepository,
                           UserRepository userRepository,
                           EmailService emailService) {
        this.eventRepository = eventRepository;
        this.eventRegistrationRepository = eventRegistrationRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        try {
            Files.createDirectories(Paths.get(UPLOAD_DIR));
        } catch (IOException e) {
            System.err.println("Could not create upload directory: " + e.getMessage());
        }
    }

    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        return eventRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Event> createEvent(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("eventDate") String eventDate,
            @RequestParam("eventTime") String eventTime,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        
        Event event = new Event(title, description, eventDate, eventTime);
        event.setRegistrationCount(0);
        
        if (image != null && !image.isEmpty()) {
            try {
                String fileName = UUID.randomUUID().toString() + "_" + image.getOriginalFilename();
                Path filePath = Paths.get(UPLOAD_DIR + fileName);
                Files.copy(image.getInputStream(), filePath);
                event.setImageUrl(BACKEND_URL + "/uploads/events/" + fileName);
            } catch (IOException e) {
                e.printStackTrace();
            }
        }
        
        Event savedEvent = eventRepository.save(event);

        // Send email notification to all users asynchronously
        List<String> allEmails = userRepository.findAll().stream()
                .map(User::getEmail)
                .collect(Collectors.toList());
        emailService.broadcastEventNotification(allEmails, title, description, eventDate, eventTime);

        return ResponseEntity.ok(savedEvent);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(
            @PathVariable Long id,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("eventDate") String eventDate,
            @RequestParam("eventTime") String eventTime,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "keepImage", required = false) String keepImage) {
        
        return eventRepository.findById(id).map(event -> {
            event.setTitle(title);
            event.setDescription(description);
            event.setEventDate(eventDate);
            event.setEventTime(eventTime);
            
            if (image != null && !image.isEmpty()) {
                try {
                    String fileName = UUID.randomUUID().toString() + "_" + image.getOriginalFilename();
                    Path filePath = Paths.get(UPLOAD_DIR + fileName);
                    Files.copy(image.getInputStream(), filePath);
                    event.setImageUrl(BACKEND_URL + "/uploads/events/" + fileName);
                } catch (IOException e) {
                    e.printStackTrace();
                }
            } else if (keepImage != null && !keepImage.isEmpty()) {
                event.setImageUrl(keepImage);
            } else {
                event.setImageUrl(null);
            }
            
            return ResponseEntity.ok(eventRepository.save(event));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        eventRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/register")
    @jakarta.transaction.Transactional
    public ResponseEntity<Event> toggleRegistration(@PathVariable Long id, java.security.Principal principal) {
        if (principal == null) return ResponseEntity.status(401).build();

        return eventRepository.findById(id).map(event -> {
            com.iskcon.temple.model.User user = userRepository.findByEmail(principal.getName()).orElse(null);
            if (user == null) return ResponseEntity.status(401).<Event>build();

            java.util.Optional<EventRegistration> existingReg = eventRegistrationRepository.findByUserAndEvent(user, event);
            if (existingReg.isPresent()) {
                eventRegistrationRepository.deleteByUserAndEvent(user, event);
                event.setRegistrationCount(Math.max(0, event.getRegistrationCount() - 1));
            } else {
                eventRegistrationRepository.save(new EventRegistration(user, event));
                event.setRegistrationCount(event.getRegistrationCount() + 1);
            }
            return ResponseEntity.ok(eventRepository.save(event));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/registrations")
    public ResponseEntity<List<Map<String, String>>> getRegistrationsForEvent(@PathVariable Long id) {
        List<EventRegistration> regs = eventRegistrationRepository.findByEventId(id);
        List<Map<String, String>> result = new ArrayList<>();
        
        for (EventRegistration reg : regs) {
            Map<String, String> userMap = new HashMap<>();
            userMap.put("id", String.valueOf(reg.getUser().getId()));
            userMap.put("fullName", reg.getUser().getFullName());
            userMap.put("email", reg.getUser().getEmail());
            userMap.put("registeredAt", reg.getRegisteredAt().toString());
            result.add(userMap);
        }
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/my-registrations")
    public ResponseEntity<List<Long>> getMyRegistrations(java.security.Principal principal) {
        if (principal == null) return ResponseEntity.status(401).build();
        
        com.iskcon.temple.model.User user = userRepository.findByEmail(principal.getName()).orElse(null);
        if (user == null) return ResponseEntity.status(401).build();
        
        List<EventRegistration> regs = eventRegistrationRepository.findAll().stream()
            .filter(r -> r.getUser().getId().equals(user.getId())).toList();
        List<Long> eventIds = regs.stream().map(r -> r.getEvent().getId()).toList();
        return ResponseEntity.ok(eventIds);
    }
}
