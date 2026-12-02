"use client"

import { toast } from "@/components/ui/toast"

export function toastSuccess(title: string, description?: string) {
  toast.add({ title, description, type: "success" })
}

export function toastError(title: string, description?: string) {
  toast.add({ title, description, type: "error" })
}

export function toastInfo(title: string, description?: string) {
  toast.add({ title, description, type: "info" })
}

export function toastWarning(title: string, description?: string) {
  toast.add({ title, description, type: "warning" })
}
