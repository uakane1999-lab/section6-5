// frontend/src/middleware.ts
import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // /admin/login は誰でもアクセス可能
  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  // /admin/* : セッションCookieがなければ404を返す
  const session = req.cookies.get('admin_session');
  if (!session) {
    // 404ページにリライト（URLはそのままで404ステータスを返す）
    return new NextResponse(null, { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  // /admin配下すべてに適用（/admin/loginは上で除外済み）
  matcher: ['/admin', '/admin/:path*'],
};
