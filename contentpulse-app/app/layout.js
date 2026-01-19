import './globals.css'

export const metadata = {
  title: 'ContentPulse - AI Content Curation',
  description: 'AI-powered content idea curation for social media marketers',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
