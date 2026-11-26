"use client"

import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import SettingsForm from "@/components/account/SettingsForm"
import { useGetUserQuery } from "@redux/api/apis/userApi"
import AccountPage from "../[username]/page"

/**
 * Rendered on hard refresh / direct navigation to /settings.
 * Intercepting routes only fire on client-side navigation, so this page
 * is responsible for showing the same "dialog over account background" UI
 * that @modal/(.)settings/page.tsx provides during soft navigation.
 */
export default function SettingsPage() {
  const router = useRouter()
  const { data: me } = useGetUserQuery(undefined)

  return (
    <>
      {/* Account page — visible behind the dialog */}
      {me && <AccountPage />}

      {/* Settings Dialog */}
      <Dialog open={true} onOpenChange={() => router.push(`/${me?.username ?? ""}`)}>
        <DialogContent
          className="h-full w-full max-w-none sm:max-w-[600px] sm:h-auto p-0 bg-background border-none sm:border-border rounded-none sm:rounded-2xl overflow-y-auto"
        >
          <VisuallyHidden>
            <DialogTitle>Account Settings</DialogTitle>
          </VisuallyHidden>
          <SettingsForm />
        </DialogContent>
      </Dialog>
    </>
  )
}