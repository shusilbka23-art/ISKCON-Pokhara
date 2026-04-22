package com.iskcon.temple.repository;

import com.iskcon.temple.model.Event;
import com.iskcon.temple.model.EventRegistration;
import com.iskcon.temple.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Long> {
    Optional<EventRegistration> findByUserAndEvent(User user, Event event);
    List<EventRegistration> findByEventId(Long eventId);
    void deleteByUserAndEvent(User user, Event event);

    @Query("SELECT COUNT(er) FROM EventRegistration er WHERE er.registeredAt >= :startDate AND er.registeredAt < :endDate")
    long countRegistrationsBetween(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}
