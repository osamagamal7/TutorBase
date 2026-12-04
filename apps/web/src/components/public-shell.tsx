import Header from '@/components/header';
import Footer from '@/components/footer';

export default function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="flex-1 px-16">{children}</main>
      <Footer />
    </>
  );
}
