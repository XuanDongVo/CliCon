"use client"
import React, {useEffect, useState} from 'react'
import {sellerService, SellerActivity} from '@/services/sellerService'

export default function SellerActivityPage() {
    const [loading, setLoading] = useState(true)
    const [activities, setActivities] = useState<SellerActivity[]>([])
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let mounted = true
        sellerService.getActivity()
            .then((res) => {
                if (!mounted) return
                setActivities(res.data || [])
            })
            .catch((err) => {
                console.error('Failed to load activity', err)
                setError(err?.message || 'Failed to load activity')
            })
            .finally(() => {
                if (mounted) setLoading(false)
            })
        return () => { mounted = false }
    }, [])

    return (
        <div className="py-10 md:py-14">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-2xl font-semibold mb-4">Nhật ký hoạt động</h1>
                {loading && <p className="text-sm text-muted-foreground">Đang tải...</p>}
                {error && <p className="text-sm text-red-500">{error}</p>}
                {!loading && !error && (
                    <div className="space-y-3">
                        {activities.length === 0 && <p className="text-sm text-muted-foreground">Chưa có hoạt động nào.</p>}
                        {activities.map((a) => (
                            <div key={a.id} className="p-4 border border-border rounded-xl bg-white">
                                <div className="flex items-center justify-between mb-1">
                                    <div className="font-medium text-foreground">{a.action}</div>
                                    <div className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleString()}</div>
                                </div>
                                {a.details && <div className="text-sm text-muted-foreground">{a.details}</div>}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
