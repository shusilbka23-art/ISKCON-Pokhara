package com.iskcon.temple.controller;

import com.iskcon.temple.model.Blog;
import com.iskcon.temple.repository.BlogRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/blogs")
public class BlogController {

    private final BlogRepository blogRepository;
    private final com.iskcon.temple.repository.CommentRepository commentRepository;
    private final com.iskcon.temple.repository.BlogLikeRepository blogLikeRepository;
    private final com.iskcon.temple.repository.UserRepository userRepository;
    private final String UPLOAD_DIR = "uploads/blogs/";
    private final String BACKEND_URL = "http://localhost:8081";

    public BlogController(BlogRepository blogRepository, 
                          com.iskcon.temple.repository.CommentRepository commentRepository,
                          com.iskcon.temple.repository.BlogLikeRepository blogLikeRepository,
                          com.iskcon.temple.repository.UserRepository userRepository) {
        this.blogRepository = blogRepository;
        this.commentRepository = commentRepository;
        this.blogLikeRepository = blogLikeRepository;
        this.userRepository = userRepository;
        try {
            Files.createDirectories(Paths.get(UPLOAD_DIR));
        } catch (IOException e) {
            System.err.println("Could not create upload directory: " + e.getMessage());
        }
    }

    @GetMapping
    public List<Blog> getAllBlogs() {
        return blogRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Blog> getBlogById(@PathVariable Long id) {
        if (id == null) return ResponseEntity.badRequest().build();
        return blogRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Blog> createBlog(
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam("author") String author,
            @RequestParam(value = "images", required = false) List<MultipartFile> images) {
        
        Blog blog = new Blog(title, content, author);
        blog.setCreatedAt(LocalDateTime.now());
        blog.setLikesCount(0); // Explicitly 0 for new posts
        
        if (images != null && !images.isEmpty()) {
            List<String> imageUrls = new ArrayList<>();
            for (MultipartFile image : images) {
                if (!image.isEmpty()) {
                    try {
                        String fileName = UUID.randomUUID().toString() + "_" + image.getOriginalFilename();
                        Path filePath = Paths.get(UPLOAD_DIR + fileName);
                        Files.copy(image.getInputStream(), filePath);
                        imageUrls.add(BACKEND_URL + "/uploads/blogs/" + fileName);
                    } catch (IOException e) {
                        e.printStackTrace();
                    }
                }
            }
            blog.setImageUrls(imageUrls);
        }
        
        return ResponseEntity.ok(blogRepository.save(blog));
    }

    @PutMapping("/{id}")
    @jakarta.transaction.Transactional
    public ResponseEntity<Blog> updateBlog(
            @PathVariable Long id,
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam(value = "keepImages", required = false) List<String> keepImages,
            @RequestParam(value = "newImages", required = false) List<MultipartFile> newImages) {
        if (id == null) return ResponseEntity.badRequest().build();
        
        return blogRepository.findById(id).map(blog -> {
            blog.setTitle(title);
            blog.setContent(content);
            
            List<String> updatedImageUrls = new ArrayList<>();
            if (keepImages != null) {
                updatedImageUrls.addAll(keepImages);
            }
            
            if (newImages != null && !newImages.isEmpty()) {
                for (MultipartFile image : newImages) {
                    if (!image.isEmpty()) {
                        try {
                            String fileName = UUID.randomUUID().toString() + "_" + image.getOriginalFilename();
                            Path filePath = Paths.get(UPLOAD_DIR + fileName);
                            Files.copy(image.getInputStream(), filePath);
                            updatedImageUrls.add(BACKEND_URL + "/uploads/blogs/" + fileName);
                        } catch (IOException e) {
                            e.printStackTrace();
                        }
                    }
                }
            }
            
            blog.setImageUrls(updatedImageUrls);
            return ResponseEntity.ok(blogRepository.save(blog));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/like")
    @jakarta.transaction.Transactional
    public ResponseEntity<Blog> toggleLike(@PathVariable Long id, java.security.Principal principal) {
        if (id == null || principal == null) return ResponseEntity.badRequest().build();
        
        return blogRepository.findById(id).map(blog -> {
            com.iskcon.temple.model.User user = userRepository.findByEmail(principal.getName()).orElse(null);
            if (user == null) return ResponseEntity.status(401).<Blog>build();

            java.util.Optional<com.iskcon.temple.model.BlogLike> existingLike = blogLikeRepository.findByUserAndBlog(user, blog);
            if (existingLike.isPresent()) {
                blogLikeRepository.deleteByUserAndBlog(user, blog);
                blog.setLikesCount(Math.max(0, blog.getLikesCount() - 1));
            } else {
                blogLikeRepository.save(new com.iskcon.temple.model.BlogLike(user, blog));
                blog.setLikesCount(blog.getLikesCount() + 1);
            }
            
            return ResponseEntity.ok(blogRepository.save(blog));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<com.iskcon.temple.model.Comment> addComment(
            @PathVariable Long id,
            @RequestBody com.iskcon.temple.model.Comment comment) {
        if (id == null) return ResponseEntity.badRequest().build();
        return blogRepository.findById(id).map(blog -> {
            comment.setBlog(blog);
            comment.setCreatedAt(LocalDateTime.now());
            return ResponseEntity.ok(commentRepository.save(comment));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBlog(@PathVariable Long id) {
        blogRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
