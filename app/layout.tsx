import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { QueryProvider } from '@/providers'
import { MockProvider } from '@/providers/mock-provider'
import { Toaster } from 'react-hot-toast'
import { ConfigProvider } from 'antd'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AlfTekPro HRMS',
  description: 'Multi-tenant HRMS system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#1890ff',
              borderRadius: 6,
            },
          }}
        >
          <QueryProvider>
            {/* <MockProvider> */}
              {children}
              <Toaster position="top-right" />
            {/* </MockProvider> */}
          </QueryProvider>
        </ConfigProvider>
      </body>
    </html>
  )
}
