import { useMutation } from "@apollo/client/react"
import { toast } from "sonner"
import { UPDATE_PROFILE } from "@/lib/graphql/queries"
import { useAuthStore } from "@/stores/auth"
import { useState } from "react"

export function useProfile() {
  const { user } = useAuthStore()
  const [name, setName] = useState(user?.name ?? "")
  const [updateProfileMutation, { loading }] = useMutation<any>(UPDATE_PROFILE)

  const hasChanges = name !== (user?.name ?? "") && name.trim().length > 0

  const updateProfile = async () => {
    try {
      const result = await updateProfileMutation({
        variables: {
          data: { name }
        }
      })
      
      if (result.data?.updateProfile) {
        const updatedUser = result.data.updateProfile
        const raw = localStorage.getItem("financy:auth")
        if (raw) {
          // Since we are using Zustand persist now, we should update the store correctly.
          useAuthStore.setState({ user: updatedUser })
        }
        toast.success("Perfil atualizado com sucesso")
        return true
      }
      return false
    } catch (error) {
      toast.error("Falha ao atualizar perfil")
      return false
    }
  }

  return {
    name,
    setName,
    loading,
    hasChanges,
    updateProfile,
    user
  }
}
