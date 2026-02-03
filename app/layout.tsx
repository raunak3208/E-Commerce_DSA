import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

export const metadata: Metadata = {
  
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased ${GeistSans.variable} ${GeistMono.variable}`}>
        {children}
        <footer className="mt-12 border-t bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">E-Commerce DSA System</h3>
                <p className="text-sm text-gray-600">
                  Demonstrating advanced data structures and algorithms in a real-world e-commerce application.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Team Members</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>Raunak Kumar Jha</li>
                  <li>Ashutosh Shukla</li>
                  <li>Arshad Khan</li>
                  <li>Shivansh Bhaduriya</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Data Structures</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>Hash Maps, BST, Heaps</li>
                  <li>Queues, Priority Queues, Stacks</li>
                  <li>Graphs, Trie, Linked Lists</li>
                </ul>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t text-center text-sm text-gray-600">
              <p>
                © 2025 E-Commerce DSA System. Created by Raunak Kumar Jha, Ashutosh Shukla, Arshad Khan, Shivansh
                Bhaduriya. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  )
}
