package com.iskcon.temple.repository;

import com.iskcon.temple.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findAllByOrderByCreatedAtDesc();

    @Query("SELECT COUNT(e) FROM Event e WHERE e.eventDate >= :today")
    long countUpcomingEvents(@Param("today") String today);
}
