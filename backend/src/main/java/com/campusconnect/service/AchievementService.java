package com.campusconnect.service;

import com.campusconnect.dto.AchievementDto;
import com.campusconnect.entity.Achievement;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.mapper.DtoMapper;
import com.campusconnect.repository.AchievementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AchievementService {
    private final AchievementRepository achievementRepository;

    @Transactional
    public AchievementDto createAchievement(AchievementDto dto) {
        Achievement ach = new Achievement();
        ach.setTitle(dto.getTitle());
        ach.setDescription(dto.getDescription());
        ach.setCategory(dto.getCategory());
        ach.setStudentName(dto.getStudentName());
        ach.setStudentRollNumber(dto.getStudentRollNumber());
        ach.setDate(dto.getDate());
        ach.setImageUrl(dto.getImageUrl() != null && !dto.getImageUrl().isEmpty() ? dto.getImageUrl() : "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80");

        Achievement saved = achievementRepository.save(ach);
        return DtoMapper.toAchievementDto(saved);
    }

    @Transactional
    public void deleteAchievement(Long id) {
        if (!achievementRepository.existsById(id)) {
            throw new ResourceNotFoundException("Achievement not found with id: " + id);
        }
        achievementRepository.deleteById(id);
    }

    public List<AchievementDto> getAllAchievements() {
        return achievementRepository.findAll().stream()
                .map(DtoMapper::toAchievementDto)
                .collect(Collectors.toList());
    }
}
