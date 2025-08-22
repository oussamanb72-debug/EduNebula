'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Star, Users, Clock } from 'lucide-react';

const CourseCard = ({ course }) => {
  const [imageError, setImageError] = useState(false);
  
  return (
    <div className="course-card">
      <div className="course-image-container">
        <Image
          src={imageError ? '/images/course-placeholder.jpg' : course.image}
          alt={course.title}
          width={300}
          height={180}
          onError={() => setImageError(true)}
          className="course-image"
        />
        <div className="course-overlay">
          <span className="course-price">${course.price.toFixed(2)}</span>
        </div>
      </div>
      
      <div className="course-content">
        <h3 className="course-title">{course.title}</h3>
        <p className="course-instructor">بواسطة: {course.instructor?.name}</p>
        
        <div className="course-meta">
          <div className="course-rating">
            <Star size={16} fill="currentColor" />
            <span>{course.rating?.toFixed(1) || '4.5'}</span>
            <span>({course.enrollment || 0})</span>
          </div>
          
          <div className="course-category">{course.category}</div>
        </div>
        
        <div className="course-level">
          <span className={`level-badge ${course.level}`}>
            {course.level === 'beginner' && 'مبتدئ'}
            {course.level === 'intermediate' && 'متوسط'}
            {course.level === 'advanced' && 'متقدم'}
          </span>
        </div>
        
        <Link href={`/courses/${course.id}`} className="view-course-btn">
          عرض الكورس
        </Link>
      </div>
    </div>
  );
};

export default CourseCard;