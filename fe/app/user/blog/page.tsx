import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Calendar, User, MessageCircle } from 'lucide-react'

const blogs = [
  {
    id: 1,
    title: 'The Future of Gaming Monitors: 4K vs 8K',
    excerpt: 'Explore the latest advancements in gaming monitor technology and how 4K and 8K displays are changing the gaming landscape.',
    author: 'John Doe',
    date: 'February 15, 2026',
    comments: 12,
    category: 'Gaming',
    image: 'Gaming',
  },
  {
    id: 2,
    title: 'Top 5 Wireless Headphones for 2026',
    excerpt: 'Discover the best wireless headphones available on the market with superior sound quality and noise cancellation.',
    author: 'Jane Smith',
    date: 'February 12, 2026',
    comments: 8,
    category: 'Audio',
    image: 'Audio',
  },
  {
    id: 3,
    title: 'How to Choose the Right Laptop Stand',
    excerpt: 'A comprehensive guide to selecting the perfect laptop stand for your workspace to improve posture and productivity.',
    author: 'Mike Johnson',
    date: 'February 10, 2026',
    comments: 5,
    category: 'Accessories',
    image: 'Accessories',
  },
  {
    id: 4,
    title: 'USB-C Technology: Everything You Need to Know',
    excerpt: 'Learn about USB-C technology, its benefits, and why it\'s becoming the standard for modern devices.',
    author: 'Sarah Williams',
    date: 'February 8, 2026',
    comments: 15,
    category: 'Tech Tips',
    image: 'USB',
  },
  {
    id: 5,
    title: 'Mechanical Keyboards: Switches and Customization',
    excerpt: 'Deep dive into mechanical keyboard switches and how to customize your keyboard for the ultimate typing experience.',
    author: 'Tom Brown',
    date: 'February 5, 2026',
    comments: 20,
    category: 'Peripherals',
    image: 'Keyboards',
  },
  {
    id: 6,
    title: 'Portable SSD vs Cloud Storage: Which Is Better?',
    excerpt: 'Compare portable SSDs and cloud storage options to help you choose the best solution for your data backup needs.',
    author: 'Emma Wilson',
    date: 'February 1, 2026',
    comments: 10,
    category: 'Storage',
    image: 'Storage',
  },
]

export default function Blog() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Blog</h1>
        <p className="text-gray-600 text-lg">Latest news, tips, and articles about technology</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((blog) => (
          <Link key={blog.id} href={`/blog/${blog.id}`}>
            <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col">
              <div className="bg-gray-100 h-48 flex items-center justify-center">
                <span className="text-gray-400">{blog.image}</span>
              </div>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex gap-2 mb-3">
                  <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-3 py-1 rounded">
                    {blog.category}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2">
                  {blog.title}
                </h3>

                <p className="text-gray-600 text-sm mb-4 flex-1 line-clamp-2">
                  {blog.excerpt}
                </p>

                <div className="border-t pt-4 space-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <User size={14} />
                    <span>{blog.author}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={14} />
                    <span>{blog.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageCircle size={14} />
                    <span>{blog.comments} Comments</span>
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
