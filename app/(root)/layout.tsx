import Footer from "@/components/shared/Footer"
import Header from "@/components/shared/Header"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundImage: 'linear-gradient(105deg, #f2f7f9 0%, #edf5fc 36%, #faf1eb 67%, #fdfcf9 100%)',
      }}
    >
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
