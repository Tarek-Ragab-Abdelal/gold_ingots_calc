import RootShell from '@/components/RootShell';
import { siteMeta, siteViewport } from '@/lib/seo';
import '../globals.css';

export const metadata = siteMeta('ar');
export const viewport = siteViewport;

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootShell lang="ar">{children}</RootShell>;
}
