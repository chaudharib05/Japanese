package com.learnjapanese.model;

import java.util.List;

public class Course {
    private String id;
    private String title;
    private String level;
    private String description;
    private String duration;
    private String price;
    private List<String> lessons;

    public Course(String id, String title, String level, String description, String duration, String price, List<String> lessons) {
        this.id = id;
        this.title = title;
        this.level = level;
        this.description = description;
        this.duration = duration;
        this.price = price;
        this.lessons = lessons;
    }

    public String getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getLevel() {
        return level;
    }

    public String getDescription() {
        return description;
    }

    public String getDuration() {
        return duration;
    }

    public String getPrice() {
        return price;
    }

    public List<String> getLessons() {
        return lessons;
    }
}
