import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export default function Settings() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your dashboard settings and preferences</p>
      </div>

      {/* General Settings */}
      <Card className="p-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-6">General Settings</h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-2">Site Name</label>
              <Input defaultValue="Bright Web" />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Copy Right</label>
              <Input defaultValue="All rights Reserved@brightweb" />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Site Logo</label>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <div className="w-16 h-16 mx-auto bg-accent rounded mb-4" />
                <p className="text-sm text-muted-foreground mb-2">Upload Logo</p>
                <Button variant="outline" size="sm">Choose File</Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* SEO Settings */}
      <Card className="p-6 space-y-6">
        <h2 className="text-xl font-semibold">SEO Settings</h2>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-2">SEO Title</label>
            <Input defaultValue="Bright web is a hybrid dashboard" />
          </div>

          <div>
            <label className="text-sm font-medium block mb-2">SEO Description</label>
            <Textarea defaultValue="Bright web is a hybrid dashboard" rows={3} />
          </div>

          <div>
            <label className="text-sm font-medium block mb-2">SEO Keywords</label>
            <Input defaultValue="CEO" />
          </div>
        </div>
      </Card>

      {/* Notification Settings */}
      <Card className="p-6 space-y-6">
        <h2 className="text-xl font-semibold">Notification Settings</h2>

        <div className="space-y-3">
          {['Email Notifications', 'Push Notifications', 'SMS Notifications', 'Marketing Emails'].map((notification) => (
            <label key={notification} className="flex items-center gap-3 p-3 border rounded hover:bg-muted/50 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
              <span className="text-sm text-foreground">{notification}</span>
            </label>
          ))}
        </div>
      </Card>

      {/* Privacy Settings */}
      <Card className="p-6 space-y-6">
        <h2 className="text-xl font-semibold">Privacy Settings</h2>

        <div className="space-y-3">
          {['Profile Public', 'Activity Visible', 'Allow Comments'].map((privacy) => (
            <label key={privacy} className="flex items-center gap-3 p-3 border rounded hover:bg-muted/50 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded" />
              <span className="text-sm text-foreground">{privacy}</span>
            </label>
          ))}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button>Save Changes</Button>
        <Button variant="outline">Cancel</Button>
      </div>
    </div>
  )
}
