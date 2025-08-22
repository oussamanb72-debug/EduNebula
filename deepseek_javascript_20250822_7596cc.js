import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { adminDb } from '@/lib/firebase/admin';
import { authOptions } from '@/lib/auth';

// GET /api/courses - جلب الكورسات
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const level = searchParams.get('level');
    const limit = parseInt(searchParams.get('limit')) || 10;
    const page = parseInt(searchParams.get('page')) || 1;
    
    let query = adminDb.collection('courses').where('published', '==', true);
    
    if (category && category !== 'all') {
      query = query.where('category', '==', category);
    }
    
    if (level && level !== 'all') {
      query = query.where('level', '==', level);
    }
    
    const snapshot = await query
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .offset((page - 1) * limit)
      .get();
    
    const courses = [];
    snapshot.forEach(doc => {
      courses.push({ id: doc.id, ...doc.data() });
    });
    
    // جلب العدد الإجمالي
    const totalSnapshot = await query.count().get();
    const total = totalSnapshot.data().count;
    
    return NextResponse.json({
      courses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}

// POST /api/courses - إنشاء كورس جديد
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // التحقق من صلاحية المستخدم كمدرس
    const userDoc = await adminDb.collection('users').doc(session.user.id).get();
    const userData = userDoc.data();
    
    if (!userData || userData.role !== 'instructor') {
      return NextResponse.json(
        { error: 'Instructor access required' },
        { status: 403 }
      );
    }
    
    const body = await request.json();
    
    // التحقق من صحة البيانات
    const requiredFields = ['title', 'description', 'category', 'level', 'price'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    // إنشاء الكورس
    const courseData = {
      title: body.title,
      description: body.description,
      category: body.category,
      level: body.level,
      price: parseFloat(body.price),
      instructor: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email
      },
      image: body.image || '/images/course-placeholder.jpg',
      videoUrl: body.videoUrl,
      published: false, // غير منشور حتى يكتمل
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const docRef = await adminDb.collection('courses').add(courseData);
    
    return NextResponse.json({
      id: docRef.id,
      ...courseData,
      message: 'Course created successfully'
    });
  } catch (error) {
    console.error('Error creating course:', error);
    return NextResponse.json(
      { error: 'Failed to create course' },
      { status: 500 }
    );
  }
}