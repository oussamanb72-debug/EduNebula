import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { storage } from '@/lib/firebase/admin';
import { authOptions } from '@/lib/auth';

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const { fileName, fileType, folder = 'uploads' } = await request.json();
    
    if (!fileName || !fileType) {
      return NextResponse.json(
        { error: 'FileName and fileType are required' },
        { status: 400 }
      );
    }
    
    // تحديد مسار الملف
    const filePath = `${folder}/${session.user.id}/${Date.now()}_${fileName}`;
    
    // إنشاء Signed URL للرفع
    const [signedUrl] = await storage
      .bucket()
      .file(filePath)
      .getSignedUrl({
        version: 'v4',
        action: 'write',
        expires: Date.now() + 15 * 60 * 1000, // 15 دقيقة
        contentType: fileType,
      });
    
    // إنشاء Signed URL للقراءة (اختياري)
    const [readUrl] = await storage
      .bucket()
      .file(filePath)
      .getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 365 * 24 * 60 * 60 * 1000, // سنة واحدة
      });
    
    return NextResponse.json({
      signedUrl,
      readUrl,
      filePath,
      message: 'Signed URL generated successfully'
    });
  } catch (error) {
    console.error('Error generating signed URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate signed URL' },
      { status: 500 }
    );
  }
}