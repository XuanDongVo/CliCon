'use client'

import { useEffect } from 'react'
import { productService } from '@/services/product'


export default function ViewTracker({ productId }: {productId: string}) {
  useEffect(() => {
    let cancelled = false

    const track = async () => {
      try {
        if (!cancelled) {
          await productService.trackProductView(productId)
        }
      } catch {
        // Ignore errors
      }
    }

    track()

    return () => {
      cancelled = true
    }
  }, [productId])

  return null
}
