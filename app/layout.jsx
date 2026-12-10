import '../docs/design/favorites-calendar.css';

export const metadata = {
  title: '공구모아',
  description: '오늘의 공구와 찜한 공구 일정을 확인하세요.',
};

export const viewport = { viewportFit: 'cover' };

export default function Layout({ children }) {
  const isStoreBuild = process.env.GONGGUMOAH_STORE_BUILD === '1' || process.env.GONGGUMOAH_IOS_BUILD === '1';
  return (
    <html lang="ko">
      <body className={isStoreBuild ? 'store-build' : undefined}>{children}</body>
    </html>
  );
}
