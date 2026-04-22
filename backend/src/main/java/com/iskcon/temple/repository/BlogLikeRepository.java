package com.iskcon.temple.repository;

import com.iskcon.temple.model.BlogLike;
import com.iskcon.temple.model.Blog;
import com.iskcon.temple.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BlogLikeRepository extends JpaRepository<BlogLike, Long> {
    Optional<BlogLike> findByUserAndBlog(User user, Blog blog);
    void deleteByUserAndBlog(User user, Blog blog);
    long countByBlog(Blog blog);
}
